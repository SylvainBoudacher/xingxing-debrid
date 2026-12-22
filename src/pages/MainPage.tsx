import { AppMenu, type Page } from "@/components/AppMenu";
import { DebridFilesModal } from "@/components/DebridFilesModal";
import { MangaLinkModal } from "@/components/MangaLinkModal";
import { NetworkErrorState } from "@/components/NetworkErrorState";
import { HomeHero } from "@/components/search/HomeHero";
import { NyaaFilterRow } from "@/components/search/NyaaFilterRow";
import { PatchNotesNotice } from "@/components/search/PatchNotesNotice";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchResults } from "@/components/search/SearchResults";
import { resolveViewMode, setAppPref } from "@/lib/appPrefs";
import { loadLibrary } from "@/lib/library";
import type { MangaItem } from "@/lib/mangaItem";
import { getCachedMangaLibrary, loadMangaLibrary, ownedMangaIds } from "@/lib/mangaLibrary";
import type { MangaRelease } from "@/lib/mangaReleases";
import { ownedTmdbKeys } from "@/lib/recommendations";
import { countFacets, filterResults, listTeams, parseResults } from "@/lib/searchFacets";
import type { SearchMode } from "@/lib/searchModes";
import type { TmdbItem } from "@/lib/tmdbItem";
import { useAddMangaRelease } from "@/lib/useAddMangaRelease";
import { useAppPrefs } from "@/lib/useAppPrefs";
import { useIdleHide } from "@/lib/useIdleHide";
import { useLibrary } from "@/lib/useLibrary";
import { useReleaseSender } from "@/lib/useReleaseSender";
import { useResultFilters } from "@/lib/useResultFilters";
import { useSearchKeys } from "@/lib/useSearchKeys";
import { useSearchSuggestions } from "@/lib/useSearchSuggestions";
import { useTrackerSearch } from "@/lib/useTrackerSearch";
import { LATEST_VERSION } from "@/lib/version";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

interface MainPageProps {
  onNavigate: (page: Page) => void;
  /** Lance la page Découverte avec une recherche TMDB pré-remplie */
  onLaunchDiscover: (query: string) => void;
  /** Ouvre directement la fiche d'un titre TMDB dans la page Découverte */
  onLaunchDiscoverItem: (item: TmdbItem) => void;
  /** Lance l'onglet Mangas de la Découverte avec une recherche MangaDex */
  onLaunchDiscoverManga: (query: string) => void;
  /** Ouvre directement la fiche d'un manga dans l'onglet Mangas de la Découverte */
  onLaunchDiscoverMangaItem: (item: MangaItem) => void;
  devMode: boolean;
  onToggleDevMode: () => void;
  onShowUpdatePreview: () => void;
  onShowMangaWelcome: () => void;
  hasPendingUpdate: boolean;
  onShowPendingUpdate: () => void;
  summerEnabled: boolean;
  /** Clés API pré-lues par useAppInit — zéro latence au montage */
  initialC411Key?: string | null;
  initialAllDebridKey?: string | null;
  initialTmdbKey?: string | null;
  initialIdleAutoHide?: boolean;
  /** Mode courant de la barre, conservé par App entre les navigations */
  searchMode: SearchMode;
  onSearchModeChange: (mode: SearchMode) => void;
  /** Recherche tracker à lancer au montage (depuis la fiche Découverte) */
  initialSearch?: { query: string; source: "c411" | "nyaa" } | null;
  /** Notifie que `initialSearch` a été consommé (évite un relancement au remontage) */
  onSearchConsumed?: () => void;
}

export function MainPage({
  onNavigate,
  onLaunchDiscover,
  onLaunchDiscoverItem,
  onLaunchDiscoverManga,
  onLaunchDiscoverMangaItem,
  devMode,
  onToggleDevMode,
  onShowUpdatePreview,
  onShowMangaWelcome,
  hasPendingUpdate,
  onShowPendingUpdate,
  summerEnabled,
  initialC411Key,
  initialAllDebridKey,
  initialTmdbKey,
  initialIdleAutoHide = true,
  initialSearch,
  onSearchConsumed,
  searchMode,
  onSearchModeChange,
}: MainPageProps) {
  const [query, setQuery] = useState(initialSearch?.query ?? "");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mangaLink, setMangaLink] = useState<MangaRelease | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const prefs = useAppPrefs();
  const idle = useIdleHide(initialIdleAutoHide);
  const { tmdbKey, c411KeyRef, allDebridKeyRef } = useSearchKeys({
    c411: initialC411Key,
    allDebrid: initialAllDebridKey,
    tmdb: initialTmdbKey,
  });

  // Titres déjà en bibliothèque : badge dans l'auto-complete.
  const library = useLibrary();
  const ownedKeys = useMemo(() => ownedTmdbKeys(library), [library]);
  const [ownedMangas, setOwnedMangas] = useState<Set<string>>(() =>
    ownedMangaIds(getCachedMangaLibrary() ?? []),
  );
  useEffect(() => {
    void loadLibrary();
    void loadMangaLibrary().then((lib) => setOwnedMangas(ownedMangaIds(lib)));
  }, []);

  const filters = useResultFilters();
  const tracker = useTrackerSearch({
    query,
    mode: searchMode,
    getC411Key: () => c411KeyRef.current,
    initialSearch,
    onInitialSearchConsumed: onSearchConsumed,
    onNewSearch: filters.reset,
    onPageChanged: () => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" }),
  });
  const { phase, results } = tracker;

  const suggestions = useSearchSuggestions({
    query,
    mode: searchMode,
    focused: searchFocused,
    tmdbKey,
    onClose: blurSearch,
    onSelectTitle: onLaunchDiscoverItem,
    onSelectManga: onLaunchDiscoverMangaItem,
  });

  const sender = useReleaseSender({
    getC411Key: () => c411KeyRef.current,
    getAllDebridKey: () => allDebridKeyRef.current,
    onOpenLibrary: () => onNavigate("library"),
  });
  const { addingHash, addRelease } = useAddMangaRelease({
    getC411Key: () => c411KeyRef.current,
    getAllDebridKey: () => allDebridKeyRef.current,
    onAdded: () => {
      setMangaLink(null);
      setOwnedMangas(ownedMangaIds(getCachedMangaLibrary() ?? []));
    },
  });

  const parsedResults = useMemo(() => parseResults(results ?? []), [results]);
  const facets = useMemo(() => countFacets(parsedResults), [parsedResults]);
  const displayed = useMemo(
    () => filterResults(parsedResults, filters.values),
    [parsedResults, filters.values],
  );
  const teamSuggestions = useMemo(
    () => (tracker.tracker === "nyaa" ? listTeams(parsedResults) : []),
    [parsedResults, tracker.tracker],
  );

  function blurSearch() {
    searchInputRef.current?.blur();
    setSearchFocused(false);
  }

  function dismissPatchNotes() {
    setAppPref("patchnotesSeen", LATEST_VERSION);
  }

  function handleSubmit() {
    const q = query.trim();
    if (!q) return;
    if (searchMode === "discover") return onLaunchDiscover(q);
    if (searchMode === "manga") return onLaunchDiscoverManga(q);
    if (searchMode === "c411") blurSearch();
    void tracker.search(searchMode);
  }

  // Changement de mode via le dropdown. On ne soumet pas automatiquement ;
  // seule exception : basculer entre trackers bruts pendant qu'on affiche déjà
  // des résultats relance la recherche sur le nouveau site.
  function selectMode(mode: SearchMode) {
    if (mode === searchMode) return;
    onSearchModeChange(mode);
    if ((mode === "c411" || mode === "nyaa") && phase === "active" && query.trim())
      void tracker.search(mode);
  }

  return (
    <main
      onMouseMove={idle.wake}
      className={`relative flex min-h-screen flex-col transition-opacity duration-1000 ${idle.visible ? "opacity-100" : "opacity-0"} ${
        summerEnabled
          ? ""
          : "bg-[#f4f6fc] bg-[radial-gradient(ellipse_70%_45%_at_50%_52%,_#d7e0fb_0%,_#edf1fa_45%,_#fafbfe_75%)] dark:bg-black dark:bg-[radial-gradient(ellipse_70%_45%_at_50%_52%,_#0c1d56_0%,_#04091a_45%,_#000000_75%)]"
      }`}
    >
      <PatchNotesNotice
        visible={prefs.patchnotesSeen !== LATEST_VERSION}
        onRead={() => {
          dismissPatchNotes();
          onNavigate("patchnotes");
        }}
        onDismiss={dismissPatchNotes}
      />

      {/* Même position que le menu des autres pages (barre h-14, px-10). */}
      <div className="absolute top-3 right-10 z-10">
        <AppMenu
          currentPage="main"
          onNavigate={onNavigate}
          hasPendingUpdate={hasPendingUpdate}
          onShowPendingUpdate={onShowPendingUpdate}
          devMode={devMode}
          onToggleDevMode={onToggleDevMode}
          onShowUpdatePreview={onShowUpdatePreview}
          onShowMangaWelcome={onShowMangaWelcome}
        />
      </div>

      <div ref={scrollRef} className="flex-1 flex flex-col items-center overflow-y-auto">
        <motion.div
          layout
          transition={{
            type: "spring",
            stiffness: 240,
            damping: 30,
            mass: 0.9,
          }}
          onLayoutAnimationComplete={() => tracker.advancePhase("bar-returning", "idle")}
          className={`relative flex flex-col items-center w-full ${phase === "active" || phase === "results-exiting" ? "mt-16 mb-6" : "my-auto"}`}
        >
          <HomeHero
            visible={phase === "idle"}
            onNavigate={onNavigate}
            onExited={() => tracker.advancePhase("title-exiting", "active")}
          />
          <SearchBar
            inputRef={searchInputRef}
            query={query}
            mode={searchMode}
            loading={tracker.loading}
            hasResults={results !== null}
            suggestions={suggestions}
            ownedKeys={ownedKeys}
            ownedMangaIds={ownedMangas}
            onQueryChange={setQuery}
            onSelectMode={selectMode}
            onFocusChange={setSearchFocused}
            onSubmit={handleSubmit}
            onClear={() => {
              setQuery("");
              tracker.clear();
            }}
          >
            <NyaaFilterRow
              visible={searchMode === "nyaa" && (searchFocused || phase === "active")}
              filters={tracker.nyaaFilters}
              teamSuggestions={teamSuggestions}
              onChange={tracker.setNyaaFilters}
            />
          </SearchBar>
          {/* Réserve l'espace des filtres nyaa pour que les résultats se
              décalent dessous au lieu d'être recouverts. */}
          <motion.div
            aria-hidden
            initial={false}
            animate={{ height: phase === "active" && searchMode === "nyaa" ? 104 : 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          />
        </motion.div>

        <AnimatePresence>
          {tracker.error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <NetworkErrorState
                message={tracker.error}
                onRetry={() => tracker.search(tracker.tracker)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "active" && results !== null && results.length === 0 && (
            <motion.p
              key="empty"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-zinc-500 text-sm"
            >
              Aucun résultat pour "{query}".
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence
          onExitComplete={() => tracker.advancePhase("results-exiting", "bar-returning")}
        >
          {phase === "active" && results && results.length > 0 && (
            <SearchResults
              key={tracker.searchKey}
              displayed={displayed}
              total={tracker.total}
              facets={facets}
              filters={filters}
              sort={{
                sortBy: tracker.sortBy,
                sortDir: tracker.sortDir,
                onSort: tracker.changeSort,
                onSortDir: tracker.changeSortDir,
              }}
              showFilters={searchMode === "c411"}
              simple={resolveViewMode(prefs, "search") === "simple"}
              showTeam={tracker.tracker === "nyaa"}
              actions={{
                sendingIndex: sender.sendingIndex,
                libraryIndex: sender.libraryIndex,
                addingHash,
                onSend: sender.send,
                onLinkManga: setMangaLink,
              }}
              page={tracker.page}
              totalPages={tracker.totalPages}
              loading={tracker.loading}
              onPageChange={tracker.goToPage}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {sender.debridModal && (
          <DebridFilesModal
            modal={sender.debridModal}
            getAllDebridKey={() => allDebridKeyRef.current}
            onClose={sender.closeDebridModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mangaLink && (
          <MangaLinkModal
            release={mangaLink}
            busy={addingHash !== null}
            onPick={addRelease}
            onClose={() => setMangaLink(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
