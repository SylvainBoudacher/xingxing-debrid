import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  beginBulkDownload,
  bulkTaskEnd,
  bulkTaskStart,
  endBulkDownload,
  getDownloadBatchSize,
  isBulkCancelled,
  recordDownloadFailure,
  startDownload,
  type UnlockedLink,
} from "@/lib/downloads";
import { libraryFileName } from "@/lib/downloadMeta";
import { toast } from "sonner";
import { toastNetworkError } from "@/lib/networkError";
import { openInVlc, toastVlcOrNetworkError } from "@/lib/player";

// Actions AllDebrid sur un lien debride (copie presse-papier, VLC, telechargement).
// Partage entre MainPage et DiscoverPage. `getKey` fournit la cle AllDebrid au
// moment de l'appel (les pages la gardent dans un ref rempli au montage).
// Au-dela de ce nombre de fichiers, une action groupee demande confirmation.
export const BULK_CONFIRM_THRESHOLD = 6;

export interface PendingBulk {
  // Libelle de l'action, affiche dans la modale de confirmation.
  action: "download" | "vlc" | "copy";
  count: number;
  run: () => void;
}

export function useDebridActions(getKey: () => string) {
  const [pendingBulk, setPendingBulk] = useState<PendingBulk | null>(null);
  const [downloadingLink, setDownloadingLink] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [vlcLink, setVlcLink] = useState<string | null>(null);
  // État des actions groupées, identifie par une clé arbitraire (ex. infoHash).
  const [bulkDownloading, setBulkDownloading] = useState<string | null>(null);
  const [bulkCopying, setBulkCopying] = useState<string | null>(null);
  const [bulkVlc, setBulkVlc] = useState<string | null>(null);

  // `getKey` est une closure recréée à chaque render par l'appelant : on la
  // garde dans un ref pour que les callbacks ci-dessous restent stables et que
  // les cartes mémoïsées ne re-render pas à chaque rendu de la page.
  const getKeyRef = useRef(getKey);
  useEffect(() => {
    getKeyRef.current = getKey;
  });

  const unlockAll = useCallback(async (links: string[]): Promise<string[]> => {
    const urls: string[] = [];
    for (const link of links) {
      const { link: url } = await invoke<UnlockedLink>("unlock_link", {
        link,
        alldebridKey: getKeyRef.current(),
      });
      urls.push(url);
    }
    return urls;
  }, []);

  const copyLink = useCallback(async function copyLink(link: string) {
    setCopiedLink(link);
    try {
      const { link: url } = await invoke<UnlockedLink>("unlock_link", {
        link,
        alldebridKey: getKeyRef.current(),
      });
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié");
    } catch (err) {
      toastNetworkError(err, () => copyLink(link));
    } finally {
      setTimeout(() => setCopiedLink(null), 2000);
    }
  }, []);

  const openVlc = useCallback(async function openVlc(link: string) {
    setVlcLink(link);
    try {
      const { link: url } = await invoke<UnlockedLink>("unlock_link", {
        link,
        alldebridKey: getKeyRef.current(),
      });
      await openInVlc([url]);
      toast.success("Ouvert dans VLC");
    } catch (err) {
      toastVlcOrNetworkError(err, () => openVlc(link));
    } finally {
      setVlcLink(null);
    }
  }, []);

  const downloadFile = useCallback(async function downloadFile(link: string) {
    setDownloadingLink(link);
    try {
      const unlocked = await invoke<UnlockedLink>("unlock_link", {
        link,
        alldebridKey: getKeyRef.current(),
      });
      await startDownload(unlocked);
    } catch (err) {
      toastNetworkError(err, () => downloadFile(link));
    } finally {
      setDownloadingLink(null);
    }
  }, []);

  // Débride et télécharge les liens par lots de N en parallèle (réglage
  // `download_batch_size`). Chaque worker débride puis télécharge un lien à la
  // fois ; jusqu'à N workers tournent de front. La progression agrégée alimente
  // la modal globale via le store des téléchargements.
  const runDownloadMany = useCallback(async function runDownloadMany(
    links: string[],
    groupKey: string,
  ) {
    if (links.length === 0) return;
    setBulkDownloading(groupKey);
    const batchSize = await getDownloadBatchSize();
    beginBulkDownload(links.length);
    let next = 0;
    let firstError: unknown = null;
    const worker = async () => {
      while (next < links.length) {
        if (isBulkCancelled()) break;
        const link = links[next++];
        bulkTaskStart();
        try {
          const unlocked = await invoke<UnlockedLink>("unlock_link", {
            link,
            alldebridKey: getKeyRef.current(),
          });
          await startDownload(unlocked);
        } catch (err) {
          recordDownloadFailure(libraryFileName(link) ?? "Fichier inconnu", err);
          if (firstError === null) firstError = err;
        } finally {
          bulkTaskEnd();
        }
      }
    };
    try {
      await Promise.all(Array.from({ length: Math.min(batchSize, links.length) }, worker));
      if (firstError !== null) throw firstError;
    } catch (err) {
      toastNetworkError(err, () => runDownloadMany(links, groupKey));
    } finally {
      endBulkDownload();
      setBulkDownloading(null);
    }
  }, []);

  const runCopyMany = useCallback(
    async function runCopyMany(links: string[], groupKey: string) {
      if (links.length === 0) return;
      setBulkCopying(groupKey);
      try {
        const urls = await unlockAll(links);
        await navigator.clipboard.writeText(urls.join("\n"));
        toast.success(`${urls.length} liens copiés`);
      } catch (err) {
        toastNetworkError(err, () => runCopyMany(links, groupKey));
      } finally {
        setTimeout(() => setBulkCopying(null), 2000);
      }
    },
    [unlockAll],
  );

  const runOpenVlcMany = useCallback(
    async function runOpenVlcMany(links: string[], groupKey: string) {
      if (links.length === 0) return;
      setBulkVlc(groupKey);
      try {
        const urls = await unlockAll(links);
        await openInVlc(urls);
        toast.success("Playlist ouverte dans VLC");
      } catch (err) {
        toastVlcOrNetworkError(err, () => runOpenVlcMany(links, groupKey));
      } finally {
        setBulkVlc(null);
      }
    },
    [unlockAll],
  );

  // Garde commune : une action sur beaucoup de fichiers passe par la modale.
  const guard = useCallback(
    (action: PendingBulk["action"], fn: (links: string[], groupKey: string) => void) =>
      (links: string[], groupKey: string) => {
        if (links.length <= BULK_CONFIRM_THRESHOLD) return fn(links, groupKey);
        setPendingBulk({ action, count: links.length, run: () => fn(links, groupKey) });
      },
    [],
  );

  const downloadMany = useMemo(() => guard("download", runDownloadMany), [guard, runDownloadMany]);
  const copyMany = useMemo(() => guard("copy", runCopyMany), [guard, runCopyMany]);
  const openVlcMany = useMemo(() => guard("vlc", runOpenVlcMany), [guard, runOpenVlcMany]);

  const confirmBulk = useCallback(() => {
    pendingBulk?.run();
    setPendingBulk(null);
  }, [pendingBulk]);
  const cancelBulk = useCallback(() => setPendingBulk(null), []);

  return useMemo(
    () => ({
      downloadingLink,
      copiedLink,
      vlcLink,
      copyLink,
      openVlc,
      downloadFile,
      bulkDownloading,
      bulkCopying,
      bulkVlc,
      downloadMany,
      copyMany,
      openVlcMany,
      pendingBulk,
      confirmBulk,
      cancelBulk,
    }),
    [
      downloadingLink,
      copiedLink,
      vlcLink,
      copyLink,
      openVlc,
      downloadFile,
      bulkDownloading,
      bulkCopying,
      bulkVlc,
      downloadMany,
      copyMany,
      openVlcMany,
      pendingBulk,
      confirmBulk,
      cancelBulk,
    ],
  );
}
