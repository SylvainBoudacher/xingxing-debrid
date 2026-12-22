import { flattenFiles, isVideoFile, type DebridFile } from "@/lib/debrid";
import {
  applyEnrichment,
  getCachedLibrary,
  isWholeWatched,
  setWholeWatched,
  updateLibrary,
  type LibraryEntry,
  type TmdbMeta,
} from "@/lib/library";
import { invoke } from "@tauri-apps/api/core";
import { toast } from "sonner";

// Actions sur la bibliothèque. Fonctions de module, donc d'identité stable :
// les passer en props ne casse pas le React.memo des cartes.

export function reorderEntries(next: LibraryEntry[]): void {
  updateLibrary(() => next);
}

export function replaceEntry(updated: LibraryEntry): void {
  updateLibrary((prev) => prev.map((e) => (e.infoHash === updated.infoHash ? updated : e)));
}

/** Retire une entrée sans proposer d'annuler. */
export function dropEntry(infoHash: string): void {
  updateLibrary((prev) => prev.filter((e) => e.infoHash !== infoHash));
}

// Ré-insère des entrées supprimées (annulation). Ignore celles déjà présentes.
function restoreEntries(restored: LibraryEntry[]): void {
  updateLibrary((prev) => {
    const have = new Set(prev.map((e) => e.infoHash));
    return [...prev, ...restored.filter((e) => !have.has(e.infoHash))];
  });
}

/** Supprime des entrées avec un toast « Annuler ». */
export function removeWithUndo(
  hashes: Set<string>,
  message: (removed: LibraryEntry[]) => string,
): void {
  const removed = (getCachedLibrary() ?? []).filter((e) => hashes.has(e.infoHash));
  if (removed.length === 0) return;
  updateLibrary((prev) => prev.filter((e) => !hashes.has(e.infoHash)));
  toast.success(message(removed), {
    action: { label: "Annuler", onClick: () => restoreEntries(removed) },
  });
}

/** Supprime un titre depuis sa carte (toutes ses entrées pour une série). */
export function removeTitle(hashes: string[]): void {
  removeWithUndo(new Set(hashes), () => "Titre supprimé");
}

export function removeSingleTitle(hash: string): void {
  removeTitle([hash]);
}

export function setEntriesWatched(hashes: Set<string>, value: boolean): void {
  updateLibrary((prev) =>
    prev.map((e) => (hashes.has(e.infoHash) ? setWholeWatched(e, value) : e)),
  );
}

export function toggleEntryWatched(entry: LibraryEntry): void {
  setEntriesWatched(new Set([entry.infoHash]), !isWholeWatched(entry));
}

export function setEntriesTmdb(hashes: Set<string>, tmdb: TmdbMeta): void {
  updateLibrary((prev) => prev.map((e) => (hashes.has(e.infoHash) ? { ...e, tmdb } : e)));
}

/** Écrit les genres récupérés sur TMDB, indexés par `mediaType:id`. */
export function applyGenres(genresById: Map<string, number[]>): void {
  updateLibrary((prev) =>
    prev.map((e) => {
      const ids = e.tmdb && genresById.get(`${e.tmdb.mediaType}:${e.tmdb.id}`);
      return ids ? { ...e, tmdb: { ...e.tmdb!, genreIds: ids } } : e;
    }),
  );
}

// Null si AllDebrid n'a rien à donner (pas encore prêt, magnet disparu, réseau).
async function fetchFiles(entry: LibraryEntry, allDebridKey: string): Promise<DebridFile[] | null> {
  try {
    const json = await invoke<{ data?: { magnets?: Array<{ files?: unknown[] }> } }>(
      "get_magnet_files",
      { id: entry.magnetId, alldebridKey: allDebridKey },
    );
    const raw = json.data?.magnets?.[0]?.files ?? [];
    return raw.length > 0 ? flattenFiles(raw) : null;
  } catch {
    // magnet retiré du compte partagé ou réseau : on garde la coche unique
    return null;
  }
}

/**
 * Récupère les fichiers des entrées pas encore enrichies (torrent envoyé
 * pendant le débridage). Best-effort, échec silencieux par entrée.
 */
export async function enrichMissing(
  entries: LibraryEntry[],
  allDebridKey: string | null | undefined,
): Promise<void> {
  if (!allDebridKey) return;
  const pending = entries.filter((e) => !e.enriched && e.magnetId != null);
  const byHash = new Map<string, DebridFile[]>();
  await Promise.all(
    pending.map(async (e) => {
      const files = await fetchFiles(e, allDebridKey);
      if (files) byHash.set(e.infoHash, files);
    }),
  );
  if (byHash.size === 0) return;

  // Fusion avec l'état COURANT (l'utilisateur a pu cocher pendant le fetch) :
  // applyEnrichment préserve `watched`. On retire les entrées sans vidéo.
  updateLibrary((prev) =>
    prev.flatMap((e) => {
      const files = byHash.get(e.infoHash);
      if (!files) return [e];
      return files.some((f) => isVideoFile(f.name)) ? [applyEnrichment(e, files)] : [];
    }),
  );
}
