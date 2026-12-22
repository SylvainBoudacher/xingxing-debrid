import type { Page } from "@/components/AppMenu";
import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryItems } from "@/components/library/LibraryItems";
import { LibraryCustomBar } from "@/components/LibraryCustomBar";
import { LibraryDisplayMenu } from "@/components/LibraryDisplayMenu";
import { LibraryResumeBanner } from "@/components/LibraryResumeBanner";
import { LibraryToolbar } from "@/components/LibraryToolbar";
import type { LibraryEntry } from "@/lib/library";
import { replaceEntry } from "@/lib/libraryActions";
import type { LibraryLayout } from "@/lib/libraryPrefs";
import type { LibraryCategories } from "@/lib/useLibraryCategories";
import type { LibraryDisplay } from "@/lib/useLibraryDisplay";
import type { LibraryItemsView } from "@/lib/useLibraryItems";
import type { LibrarySelection } from "@/lib/useLibrarySelection";
import { AnimatePresence } from "motion/react";
import type { Ref } from "react";

interface LibraryMediaTabProps {
  bar: { ref: Ref<HTMLDivElement>; top: number; stuck: boolean };
  entries: LibraryEntry[];
  view: LibraryItemsView;
  query: string;
  onQueryChange: (query: string) => void;
  display: LibraryDisplay;
  categories: LibraryCategories;
  selection: LibrarySelection;
  controls: LibraryCardControls;
  onOpen: (hash: string | null, groupId: number | null) => void;
  tmdbKey?: string;
  onNavigate: (page: Page) => void;
}

/** Onglet Films & Séries : barre d'outils, reprise, catégories et titres. */
export function LibraryMediaTab({
  bar,
  entries,
  view,
  query,
  onQueryChange,
  display,
  categories,
  selection,
  controls,
  onOpen,
  tmdbKey,
  onNavigate,
}: LibraryMediaTabProps) {
  const { prefs, change, genreFilter } = display;

  function changeLayout(next: LibraryLayout) {
    // La sélection multiple n'existe qu'en vue grille.
    if (next === "list") selection.exit();
    change("layout", next);
  }

  // Le rangement par sélection n'existe qu'en vue grille : on y bascule plutôt
  // que de laisser un bouton sans effet en vue liste.
  function toggleClassifying() {
    if (selection.active) return selection.exit();
    if (prefs.layout === "list") changeLayout("grid");
    selection.start();
  }

  function resetSearch() {
    onQueryChange("");
    change("filter", "all");
  }

  return (
    <>
      <LibraryToolbar
        barRef={bar.ref}
        top={bar.top}
        stuck={bar.stuck}
        query={query}
        onQueryChange={onQueryChange}
        filter={prefs.filter}
        counts={view.counts}
        onFilterChange={(filter) => change("filter", filter)}
        layout={prefs.layout}
        onLayoutChange={changeLayout}
        selectMode={selection.active}
        onToggleSelect={selection.active ? selection.exit : selection.start}
        displayMenu={
          <LibraryDisplayMenu
            sort={prefs.sort}
            onSortChange={(sort) => change("sort", sort)}
            grouping={prefs.grouping}
            onGroupingChange={(grouping) => change("grouping", grouping)}
            posterSize={prefs.layout === "grid" ? prefs.posterSize : undefined}
            onPosterSizeChange={(size) => change("posterSize", size)}
            genreOptions={view.genres}
            genreFilter={genreFilter}
            onToggleGenre={display.toggleGenre}
            onClearGenres={display.clearGenres}
          />
        }
      />

      {/* Reprise du prochain épisode : masquée dès qu'une recherche, un filtre
      ou un genre est actif, on cherche alors autre chose. */}
      <AnimatePresence>
        {!query && prefs.filter === "all" && genreFilter.size === 0 && (
          <LibraryResumeBanner
            entries={entries}
            onOpen={onOpen}
            onChange={replaceEntry}
            debrid={controls.debrid}
            autoWatchOnPlay={controls.autoWatchOnPlay}
            simple={controls.simple}
            tmdbKey={tmdbKey}
            collapsed={prefs.resumeCollapsed}
            onToggleCollapsed={() => change("resumeCollapsed", !prefs.resumeCollapsed)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {prefs.grouping === "category" && (
          <LibraryCustomBar
            categoryCount={categories.config.categories.length}
            selectMode={selection.active}
            onCreate={() => categories.startCreate([])}
            onToggleSelect={toggleClassifying}
          />
        )}
      </AnimatePresence>

      <LibraryItems
        view={view}
        query={query}
        display={display}
        categories={categories}
        selection={selection}
        controls={controls}
        onResetSearch={resetSearch}
        onNavigate={onNavigate}
      />
    </>
  );
}
