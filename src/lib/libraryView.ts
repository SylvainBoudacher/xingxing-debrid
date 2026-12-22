import {
  isWholeWatched,
  libraryCounts,
  progressRatio,
  type DisplayItem,
  type LibraryEntry,
} from "@/lib/library";
import { itemHashes } from "@/lib/libraryCategories";
import type { LibraryFilter, LibrarySort } from "@/lib/libraryPrefs";

const SORTERS: Record<
  Exclude<LibrarySort, "manual">,
  (a: LibraryEntry, b: LibraryEntry) => number
> = {
  recent: (a, b) => b.addedAt - a.addedAt,
  title: (a, b) => a.title.localeCompare(b.title),
  size: (a, b) => b.size - a.size,
  progress: (a, b) => progressRatio(a) - progressRatio(b),
};

/** Entrées à afficher, triées, selon le filtre vu / à voir et la recherche. */
export function visibleEntries(
  entries: LibraryEntry[],
  { filter, sort, query }: { filter: LibraryFilter; sort: LibrarySort; query: string },
): LibraryEntry[] {
  const q = query.trim().toLowerCase();
  const filtered = entries.filter((e) => {
    if (filter !== "all" && isWholeWatched(e) !== (filter === "done")) return false;
    return (
      q === "" ||
      e.title.toLowerCase().includes(q) ||
      (e.tmdb?.title.toLowerCase().includes(q) ?? false)
    );
  });
  return sort === "manual" ? filtered : filtered.sort(SORTERS[sort]);
}

/** Nombre de cartes cochées : une série compte si toutes ses entrées le sont. */
export function countSelected(items: DisplayItem[], selected: Set<string>): number {
  return items.filter((item) => itemHashes(item).every((h) => selected.has(h))).length;
}

/** Hashes des cartes cochées : une série en fournit un par saison. */
export function selectedItemHashes(items: DisplayItem[], selected: Set<string>): string[] {
  return items
    .map(itemHashes)
    .filter((hashes) => hashes.some((h) => selected.has(h)))
    .flat();
}

/** Nombre de titres : une série regroupée compte pour un. */
export function countTitles(entries: LibraryEntry[]): number {
  return libraryCounts(entries).all;
}
