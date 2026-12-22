import { groupLibraryEntries, libraryCounts, type LibraryEntry } from "@/lib/library";
import type { CategoryConfig } from "@/lib/libraryCategories";
import { buildLibraryBlocks, filterByGenres, genreOptions } from "@/lib/librarySections";
import { visibleEntries } from "@/lib/libraryView";
import type { LibraryDisplay } from "@/lib/useLibraryDisplay";
import { useMemo } from "react";

/** Titres à afficher selon les réglages, la recherche et les catégories. */
export function useLibraryItems(
  entries: LibraryEntry[],
  { prefs, genreFilter }: LibraryDisplay,
  query: string,
  categories: CategoryConfig,
) {
  const { filter, sort, grouping } = prefs;
  const counts = useMemo(() => libraryCounts(entries), [entries]);
  const visible = useMemo(
    () => visibleEntries(entries, { filter, sort, query }),
    [entries, filter, sort, query],
  );

  // Le glisser-déposer ne réordonne que la liste complète (sans filtre ni recherche).
  const canReorder =
    grouping === "none" &&
    sort === "manual" &&
    filter === "all" &&
    query.trim() === "" &&
    genreFilter.size === 0;

  const grouped = useMemo(() => groupLibraryEntries(visible), [visible]);

  // Options du filtre : calculées avant filtrage, sinon décocher un genre
  // deviendrait impossible (sa puce disparaîtrait avec les titres).
  const genres = useMemo(() => genreOptions(grouped), [grouped]);

  const displayItems = useMemo(() => filterByGenres(grouped, genreFilter), [grouped, genreFilter]);

  const blocks = useMemo(
    () => buildLibraryBlocks(displayItems, grouping, categories),
    [displayItems, grouping, categories],
  );

  return { counts, visible, canReorder, genres, displayItems, blocks };
}

export type LibraryItemsView = ReturnType<typeof useLibraryItems>;
