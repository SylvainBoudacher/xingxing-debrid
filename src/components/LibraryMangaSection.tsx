import { LibraryMangaTab } from "@/components/library/LibraryMangaTab";
import { MangaImportModal } from "@/components/MangaImportModal";
import { MangaRetagModal } from "@/components/MangaRetagModal";
import { MangaReleasesModal } from "@/components/MangaReleasesModal";
import { MangaTitlePage } from "@/components/mangaTitle/MangaTitlePage";
import { volumeKey } from "@/components/mangaTitle/volumeActions";
import { Button } from "@/components/ui/button";
import { useMangaClassifying } from "@/lib/useMangaClassifying";
import { useMangaDisplay } from "@/lib/useMangaDisplay";
import {
  beginBulkDownload,
  bulkTaskEnd,
  bulkTaskStart,
  endBulkDownload,
  getDownloadBatchSize,
  isBulkCancelled,
  recordDownloadFailure,
} from "@/lib/downloads";
import { downloadVolume, forgetLocalFile } from "@/lib/mangaDownload";
import { planImports, type PlannedImport } from "@/lib/mangaImport";
import type { MangaItem } from "@/lib/mangaItem";
import {
  getCachedMangaLibrary,
  itemFromEntry,
  loadMangaLibrary,
  removeMangaEntry,
  removeVolume,
  resolvePendingTorrent,
  setReadingDirection,
  setVolumesRead,
  updateVolume,
  volumesFromFiles,
  type MangaEntry,
  type MangaVolume,
} from "@/lib/mangaLibrary";
import { subscribeMangaRead, takeMangaReadRequest } from "@/lib/mangaReadRequest";
import { toastNetworkError } from "@/lib/networkError";
import { fetchMagnetFiles, useAddMangaRelease } from "@/lib/useAddMangaRelease";
import { ReaderPage } from "@/pages/ReaderPage";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import { AnimatePresence } from "motion/react";
import { BookMarked, Compass, FolderPlus } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { toast } from "sonner";

interface LibraryMangaSectionProps {
  tabs: ReactNode;
  bar: { ref: Ref<HTMLDivElement>; top: number; stuck: boolean };
  getC411Key: () => string;
  getAllDebridKey: () => string;
  /** Oeuvre a ouvrir a l'arrivee (action "Voir" depuis la decouverte). */
  initialMangaId?: string | null;
  /** La fiche pre-ouverte a ete consommee : ne pas la rouvrir au remontage */
  onInitialConsumed?: () => void;
  /** Ouvre la decouverte sur l'onglet Mangas. */
  onDiscover: () => void;
  /** Lecteur ou modale ouverts : la page hote suspend son raccourci Escape. */
  onBusyChange?: (busy: boolean) => void;
}

interface ReadingSession {
  mangaId: string;
  volume: MangaVolume;
}

// Onglet "Mangas" de la bibliothèque : grille des oeuvres suivies, fiche
// détaillée (tomes, téléchargement, progression) et lecteur plein écran.
export function LibraryMangaSection({
  tabs,
  bar,
  getC411Key,
  getAllDebridKey,
  initialMangaId,
  onInitialConsumed,
  onDiscover,
  onBusyChange,
}: LibraryMangaSectionProps) {
  const [entries, setEntries] = useState<MangaEntry[]>(() => getCachedMangaLibrary() ?? []);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Fiche pre-ouverte (action "Voir" d'un toast) : attendre la fin de la
  // transition de page avant de l'animer, sinon tout apparaît d'un coup.
  useEffect(() => {
    if (!initialMangaId) return;
    const timer = setTimeout(() => {
      setSelectedId(initialMangaId);
      onInitialConsumed?.();
    }, 350);
    return () => clearTimeout(timer);
    // onInitialConsumed est stable cote appelant : dep sur l'id seul.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMangaId]);
  const [downloading, setDownloading] = useState<Set<string>>(() => new Set());
  const [bulkDownloading, setBulkDownloading] = useState(false);
  const [refreshingPending, setRefreshingPending] = useState(false);
  const [findMoreFor, setFindMoreFor] = useState<MangaItem | null>(null);
  const [importing, setImporting] = useState<PlannedImport[] | null>(null);
  const [retagging, setRetagging] = useState<string | null>(null);
  const [session, setSession] = useState<ReadingSession | null>(null);

  // Tome demandé par une notification de téléchargement : fiche de l'oeuvre
  // ouverte derrière le lecteur, qu'on retrouve en le fermant.
  useEffect(() => {
    const openRequested = async () => {
      const request = takeMangaReadRequest();
      if (!request) return;
      const list = await loadMangaLibrary();
      setEntries(list);
      const volume = list
        .find((e) => e.mangaId === request.mangaId)
        ?.volumes.find((v) => v.fileName === request.fileName && v.infoHash === request.infoHash);
      if (!volume?.localPath) return;
      setSelectedId(request.mangaId);
      setSession({ mangaId: request.mangaId, volume });
    };
    void openRequested();
    return subscribeMangaRead(() => void openRequested());
  }, []);

  const refresh = useCallback(async () => {
    setEntries(await loadMangaLibrary());
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadMangaLibrary().then((list) => {
      if (!cancelled) setEntries(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const mangaIds = useMemo(() => new Set(entries.map((e) => e.mangaId)), [entries]);
  const display = useMangaDisplay(entries);
  const classifying = useMangaClassifying(mangaIds);
  const { naming } = classifying;

  const selected = useMemo(
    () => entries.find((e) => e.mangaId === selectedId) ?? null,
    [entries, selectedId],
  );

  useEffect(() => {
    onBusyChange?.(
      session !== null ||
        selected !== null ||
        findMoreFor !== null ||
        naming !== null ||
        importing !== null ||
        retagging !== null,
    );
  }, [session, selected, findMoreFor, naming, importing, retagging, onBusyChange]);

  // Import manuel : choix des .cbz sur le disque, puis identification de
  // l'oeuvre dans la modale.
  const pickFiles = useCallback(async () => {
    const picked = await openDialog({
      multiple: true,
      filters: [{ name: "Archives CBZ", extensions: ["cbz"] }],
    });
    const paths = Array.isArray(picked) ? picked : picked ? [picked] : [];
    if (paths.length === 0) return;
    setImporting(planImports(paths));
  }, []);

  const dropVolume = useCallback(
    async (mangaId: string, volume: MangaVolume) => {
      await removeVolume(mangaId, volume.fileName, volume.infoHash);
      await refresh();
    },
    [refresh],
  );

  const { addingHash, addRelease } = useAddMangaRelease({
    getC411Key,
    getAllDebridKey,
    onAdded: useCallback(() => void refresh(), [refresh]),
    onOpenLibrary: setSelectedId,
  });

  // Le "Réessayer" du toast rappelle la version courante de download, qu'une
  // closure ne peut pas capturer sans se referencer.
  const latestDownload = useRef<((mangaId: string, volume: MangaVolume) => void) | null>(null);
  const latestDownloadMany = useRef<
    ((entry: MangaEntry, volumes: MangaVolume[]) => Promise<void>) | null
  >(null);

  const markDownloading = useCallback((key: string, busy: boolean) => {
    setDownloading((prev) => {
      const next = new Set(prev);
      if (busy) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const download = useCallback(
    async (mangaId: string, volume: MangaVolume) => {
      // Un tome importe n'a pas de lien AllDebrid : rien a telecharger.
      if (volume.source === "local") {
        toast.error(
          "Ce tome vient d'un import local : son fichier est introuvable, réimportez-le.",
        );
        return null;
      }
      const key = getAllDebridKey();
      if (!key) {
        toast.error("Clé AllDebrid manquante. Configurez-la dans les paramètres.");
        return null;
      }
      markDownloading(volumeKey(volume), true);
      try {
        const title = entries.find((e) => e.mangaId === mangaId)?.meta.title ?? "Manga";
        const path = await downloadVolume(mangaId, volume, key, title);
        await refresh();
        return path;
      } catch (err) {
        toastNetworkError(err, () => latestDownload.current?.(mangaId, volume));
        return null;
      } finally {
        markDownloading(volumeKey(volume), false);
      }
    },
    [getAllDebridKey, refresh, entries, markDownloading],
  );

  // Telecharge les tomes manquants parmi `volumes` par lots de N en parallele
  // (reglage `download_batch_size`), comme le telechargement groupe des episodes.
  const downloadMany = useCallback(
    async (entry: MangaEntry, volumes: MangaVolume[]) => {
      const key = getAllDebridKey();
      if (!key) {
        toast.error("Clé AllDebrid manquante. Configurez-la dans les paramètres.");
        return;
      }
      const queue = volumes.filter(
        (v) => !v.localPath && v.source !== "local" && !downloading.has(volumeKey(v)),
      );
      if (queue.length === 0) return;

      setBulkDownloading(true);
      const batchSize = await getDownloadBatchSize();
      beginBulkDownload(queue.length);
      let next = 0;
      let firstError: unknown = null;
      const worker = async () => {
        while (next < queue.length) {
          if (isBulkCancelled()) break;
          const volume = queue[next++];
          bulkTaskStart();
          markDownloading(volumeKey(volume), true);
          try {
            await downloadVolume(entry.mangaId, volume, key, entry.meta.title);
            await refresh();
          } catch (err) {
            recordDownloadFailure(volume.fileName, err);
            if (firstError === null) firstError = err;
          } finally {
            markDownloading(volumeKey(volume), false);
            bulkTaskEnd();
          }
        }
      };
      try {
        await Promise.all(Array.from({ length: Math.min(batchSize, queue.length) }, worker));
        if (firstError !== null) throw firstError;
      } catch (err) {
        toastNetworkError(err, () => latestDownloadMany.current?.(entry, volumes));
      } finally {
        endBulkDownload();
        setBulkDownloading(false);
        await refresh();
      }
    },
    [getAllDebridKey, refresh, downloading, markDownloading],
  );

  useEffect(() => {
    latestDownload.current = download;
    latestDownloadMany.current = downloadMany;
  }, [download, downloadMany]);

  // Lire un tome non telecharge le telecharge d'abord : l'utilisateur n'a pas a
  // enchainer deux actions.
  const read = useCallback(
    async (mangaId: string, volume: MangaVolume) => {
      if (volume.localPath) {
        setSession({ mangaId, volume });
        return;
      }
      const path = await download(mangaId, volume);
      if (path) setSession({ mangaId, volume: { ...volume, localPath: path } });
    },
    [download],
  );

  const refreshPending = useCallback(
    async (entry: MangaEntry) => {
      const key = getAllDebridKey();
      if (!key || !entry.pending) return;
      setRefreshingPending(true);
      try {
        for (const pending of entry.pending) {
          const files = await fetchMagnetFiles(pending.magnetId, key);
          await resolvePendingTorrent(
            entry.mangaId,
            pending.infoHash,
            volumesFromFiles(files, pending.infoHash, pending.magnetId),
          );
        }
        await refresh();
      } catch (err) {
        toastNetworkError(err);
      } finally {
        setRefreshingPending(false);
      }
    },
    [getAllDebridKey, refresh],
  );

  const onProgress = useCallback(
    (page: number, pageCount: number) => {
      if (!session) return;
      void updateVolume(session.mangaId, session.volume.fileName, session.volume.infoHash, {
        lastPage: page,
        pageCount,
      });
    },
    [session],
  );

  const onFinished = useCallback(async () => {
    if (!session) return;
    await updateVolume(session.mangaId, session.volume.fileName, session.volume.infoHash, {
      read: true,
    });
    setSession(null);
    await refresh();
  }, [session, refresh]);

  const markRead = useCallback(
    async (mangaId: string, volumes: MangaVolume[], read: boolean) => {
      await setVolumesRead(mangaId, new Set(volumes.map(volumeKey)), read);
      await refresh();
    },
    [refresh],
  );

  const toggleRead = useCallback(
    async (mangaId: string, volume: MangaVolume) => {
      await updateVolume(mangaId, volume.fileName, volume.infoHash, { read: !volume.read });
      await refresh();
    },
    [refresh],
  );

  const retagged = entries.find((e) => e.mangaId === retagging) ?? null;

  const importModal = importing && (
    <MangaImportModal
      planned={importing}
      knownIds={mangaIds}
      onImported={(mangaId) => {
        setImporting(null);
        void refresh().then(() => setSelectedId(mangaId));
      }}
      onClose={() => setImporting(null)}
    />
  );

  if (session) {
    const entry = entries.find((e) => e.mangaId === session.mangaId);
    const volume =
      entry?.volumes.find(
        (v) => v.fileName === session.volume.fileName && v.infoHash === session.volume.infoHash,
      ) ?? session.volume;
    return (
      <ReaderPage
        key={volume.localPath}
        path={volume.localPath ?? ""}
        title={entry?.meta.title ?? ""}
        subtitle={volume.number !== null ? `Tome ${volume.number}` : volume.fileName}
        direction={entry?.readingDirection ?? "rtl"}
        initialPage={volume.lastPage ?? 0}
        onDirectionChange={(d) => {
          void setReadingDirection(session.mangaId, d).then(refresh);
        }}
        onProgress={onProgress}
        onFinished={() => void onFinished()}
        onMissing={() => {
          void forgetLocalFile(session.mangaId, volume).then(refresh);
          toast.error(
            volume.source === "local"
              ? "Le fichier importé a disparu du disque. Il ne vient pas d'AllDebrid : il faut le réimporter."
              : "Le fichier a disparu du disque, le tome est à retélécharger.",
          );
          setSession(null);
        }}
        onClose={() => {
          setSession(null);
          void refresh();
        }}
      />
    );
  }

  if (entries.length === 0) {
    return (
      <>
        <div className="flex justify-center pt-6">{tabs}</div>
        <div data-tab-view="content" className="flex flex-col items-center gap-3 py-24 text-center">
          <BookMarked className="h-8 w-8 text-zinc-400" />
          <p className="text-sm text-zinc-500">Aucun manga dans la bibliothèque.</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onDiscover}>
              <Compass />
              Parcourir le catalogue
            </Button>
            <Button variant="outline" size="sm" onClick={() => void pickFiles()}>
              <FolderPlus />
              Importer des .cbz
            </Button>
          </div>
        </div>
        <AnimatePresence>{importModal}</AnimatePresence>
      </>
    );
  }

  return (
    <>
      <LibraryMangaTab
        tabs={tabs}
        bar={bar}
        entries={entries}
        display={display}
        classifying={classifying}
        downloading={downloading}
        onRead={(mangaId, volume) => void read(mangaId, volume)}
        onOpen={setSelectedId}
        onRemove={(mangaId) => void removeMangaEntry(mangaId).then(refresh)}
        onImport={() => void pickFiles()}
      />

      <AnimatePresence>
        {selected && (
          <MangaTitlePage
            key={selected.mangaId}
            entry={selected}
            actions={{
              downloading,
              onRead: (volume) => void read(selected.mangaId, volume),
              onDownload: (volume) => void download(selected.mangaId, volume),
              onToggleRead: (volume) => void toggleRead(selected.mangaId, volume),
              onRemoveVolume: (volume) => void dropVolume(selected.mangaId, volume),
            }}
            bulkDownloading={bulkDownloading}
            refreshingPending={refreshingPending}
            overlayOpen={findMoreFor !== null || retagging !== null}
            onDownloadMany={(volumes) => void downloadMany(selected, volumes)}
            onSetRead={(volumes, isRead) => void markRead(selected.mangaId, volumes, isRead)}
            onRefreshPending={() => void refreshPending(selected)}
            onFindMore={() => setFindMoreFor(itemFromEntry(selected))}
            onRetag={() => setRetagging(selected.mangaId)}
            onRemove={() => {
              void removeMangaEntry(selected.mangaId).then(() => {
                setSelectedId(null);
                return refresh();
              });
            }}
            onClose={() => setSelectedId(null)}
          />
        )}

        {findMoreFor && (
          <MangaReleasesModal
            item={findMoreFor}
            entry={entries.find((e) => e.mangaId === findMoreFor.id) ?? null}
            getC411Key={getC411Key}
            addingHash={addingHash}
            onAdd={addRelease}
            onOpenLibrary={() => setFindMoreFor(null)}
            onClose={() => setFindMoreFor(null)}
          />
        )}

        {retagged && (
          <MangaRetagModal
            entry={retagged}
            knownIds={mangaIds}
            onRetagged={(mangaId) => {
              setRetagging(null);
              void refresh().then(() => setSelectedId(mangaId));
            }}
            onClose={() => setRetagging(null)}
          />
        )}

        {importModal}
      </AnimatePresence>
    </>
  );
}
