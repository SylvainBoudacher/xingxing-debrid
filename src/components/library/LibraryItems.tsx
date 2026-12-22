import type { Page } from "@/components/AppMenu";
import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryItemBlocks } from "@/components/library/LibraryItemBlocks";
import { LibraryReorderList } from "@/components/library/LibraryReorderList";
import { LibraryEmptyState } from "@/components/LibraryEmptyState";
import type { LibraryCategories } from "@/lib/useLibraryCategories";
import type { LibraryDisplay } from "@/lib/useLibraryDisplay";
import type { LibraryItemsView } from "@/lib/useLibraryItems";
import type { LibrarySelection } from "@/lib/useLibrarySelection";

interface LibraryItemsProps {
  view: LibraryItemsView;
  query: string;
  display: LibraryDisplay;
  categories: LibraryCategories;
  selection: LibrarySelection;
  controls: LibraryCardControls;
  onResetSearch: () => void;
  onNavigate: (page: Page) => void;
}

/** Contenu de la bibliothèque : titres, ou message expliquant l'écran vide. */
export function LibraryItems({
  view,
  query,
  display,
  categories,
  selection,
  controls,
  onResetSearch,
  onNavigate,
}: LibraryItemsProps) {
  const { prefs, genreFilter, clearGenres } = display;

  if (view.counts.all === 0) return <LibraryEmptyState kind="empty" onNavigate={onNavigate} />;
  if (view.visible.length === 0) {
    return (
      <LibraryEmptyState
        kind="noMatch"
        query={query}
        filter={prefs.filter}
        onReset={onResetSearch}
      />
    );
  }
  if (view.displayItems.length === 0 && genreFilter.size > 0) {
    return <LibraryEmptyState kind="noGenre" onClearGenres={clearGenres} />;
  }
  if (view.canReorder && !selection.active) {
    return (
      <LibraryReorderList
        entries={view.visible}
        prefs={prefs}
        selection={selection}
        controls={controls}
      />
    );
  }
  return (
    <LibraryItemBlocks
      blocks={view.blocks}
      display={display}
      categories={categories}
      selection={selection}
      controls={controls}
    />
  );
}
