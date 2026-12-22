import { AppMenu, type Page } from "@/components/AppMenu";
import { BulkConfirmDialog } from "@/components/BulkConfirmDialog";
import { DebridFilesModal } from "@/components/DebridFilesModal";
import { DiscoverReleasesModal } from "@/components/DiscoverReleasesModal";
import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryAmbience } from "@/components/library/LibraryAmbience";
import { LibraryCategoryNaming } from "@/components/library/LibraryCategoryNaming";
import { LibraryHero } from "@/components/library/LibraryHero";
import { LibraryHeroToggle } from "@/components/library/LibraryHeroToggle";
import { LibraryMediaTab } from "@/components/library/LibraryMediaTab";
import { LibraryTmdbMatch, type TmdbMatchTarget } from "@/components/library/LibraryTmdbMatch";
import { LibraryMangaSection } from "@/components/LibraryMangaSection";
import { LibrarySelectionBar } from "@/components/LibrarySelectionBar";
import { LibraryTabs, type LibraryTab } from "@/components/LibraryTabs";
import { LibraryTitlePage } from "@/components/libraryTitle/LibraryTitlePage";
import { PageHeader } from "@/components/PageHeader";
import { resolveViewMode } from "@/lib/appPrefs";
import { flushLibrary, type TmdbMeta } from "@/lib/library";
import { applyGenres, dropEntry, replaceEntry } from "@/lib/libraryActions";
import { countSelected, selectedItemHashes } from "@/lib/libraryView";
import { toggleLike } from "@/lib/likes";
import { hasMangaReadRequest, subscribeMangaRead } from "@/lib/mangaReadRequest";
import { loadMangaCategories } from "@/lib/mangaCategories";
import { prefetchMangaLibrary } from "@/lib/mangaLibrary";
import { loadMangaPrefs } from "@/lib/mangaPrefs";
import { switchTab } from "@/lib/tabTransition";
import { ownedTmdbKeys } from "@/lib/recommendations";
import type { TmdbItem } from "@/lib/tmdbItem";
import { useAppPrefs } from "@/lib/useAppPrefs";
import { useDebridActions } from "@/lib/useDebridActions";
import { useLibrary } from "@/lib/useLibrary";
import { useLibraryCategories } from "@/lib/useLibraryCategories";
import { useLibraryDebrid } from "@/lib/useLibraryDebrid";
import { useLibraryDisplay } from "@/lib/useLibraryDisplay";
import { useLibraryGenres } from "@/lib/useLibraryGenres";
import { useLibraryHero } from "@/lib/useLibraryHero";
import { useLibraryItems } from "@/lib/useLibraryItems";
import { useLibrarySelection } from "@/lib/useLibrarySelection";
import { useLikes } from "@/lib/useLikes";
import { useSendToDebrid } from "@/lib/useSendToDebrid";
import { useStickyBar } from "@/lib/useStickyBar";
import { useTitleTransition } from "@/lib/useTitleTransition";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";

interface LibraryPageProps {
  onBack: () => void;
  onNavigate: (page: Page) => void;
  /** Lance une recherche brute sur un tracker (C411 / Nyaa) via la page principale */
  onSearchTracker: (query: string, source: "c411" | "nyaa") => void;
  hasPendingUpdate: boolean;
  onShowPendingUpdate: () => void;
  initialAllDebridKey?: string | null;
  initialTmdbKey?: string | null;
  initialC411Key?: string | null;
  /** Onglet ouvert à l'arrivée (ex. "manga" depuis le menu "Mes mangas") */
  initialTab?: LibraryTab;
  /** Oeuvre manga à ouvrir directement (action "Voir" d'une fiche) */
  initialMangaId?: string | null;
  /** Fiche à ouvrir directement (venant de l'action "Voir" d'un toast) */
  initialExpandedHash?: string | null;
  initialExpandedGroupId?: number | null;
}

// La fiche C411 attend un TmdbItem : les métadonnées enregistrées n'ont pas de
// titre original (la recherche retombe sur le titre affiché).
function tmdbItemOf(meta: TmdbMeta): TmdbItem {
  return { ...meta, originalTitle: "" };
}

// Recul de la bibliothèque sous la fiche, façon modale iOS.
const RECEDE_SCALE = 0.985;
const RECEDE_TRANSITION = { duration: 0.3, ease: [0.22, 1, 0.36, 1] } as const;

export function LibraryPage({
  onBack,
  onNavigate,
  onSearchTracker,
  hasPendingUpdate,
  onShowPendingUpdate,
  initialAllDebridKey,
  initialTmdbKey,
  initialC411Key,
  initialTab,
  initialMangaId,
  initialExpandedHash,
  initialExpandedGroupId,
}: LibraryPageProps) {
  const tmdbKey = initialTmdbKey ?? undefined;
  const getAllDebridKey = () => initialAllDebridKey ?? "";
  const getC411Key = () => initialC411Key ?? "";

  const [tab, setTab] = useState<LibraryTab>(() =>
    hasMangaReadRequest() ? "manga" : (initialTab ?? "media"),
  );
  // Tome à lire demandé par une notification : l'onglet Mangas monte sa section,
  // qui ouvre le lecteur.
  useEffect(() => subscribeMangaRead(() => setTab("manga")), []);
  // Lecteur ou fiche manga ouverts : Escape leur revient, pas au retour accueil.
  const [mangaBusy, setMangaBusy] = useState(false);
  // Fiche manga pré-ouverte : consommée une seule fois, sinon un aller-retour
  // entre les onglets (qui démonte la section) la rouvrirait toute seule.
  const [pendingMangaId, setPendingMangaId] = useState<string | null>(initialMangaId ?? null);

  const entries = useLibrary();
  const [query, setQuery] = useState("");
  const appPrefs = useAppPrefs();
  const simple = resolveViewMode(appPrefs, "library") === "simple";
  const display = useLibraryDisplay();
  const selection = useLibrarySelection();
  const categories = useLibraryCategories((hashes) => {
    if (hashes.length > 0) selection.exit();
    display.change("grouping", "category");
  });
  const { naming } = categories;
  const view = useLibraryItems(entries, display, query, categories.config);
  const hero = useLibraryHero(entries);
  // Masqué dès qu'une recherche, un filtre ou un genre est actif : on cherche
  // alors autre chose, et les résultats remontent en haut de la page.
  const browsing = !query && display.prefs.filter === "all" && display.genreFilter.size === 0;
  const heroTarget = browsing ? hero.active : null;
  const heroCollapsed = display.prefs.resumeCollapsed;
  const magnets = useLibraryDebrid(entries, initialAllDebridKey);
  const debrid = useDebridActions(getAllDebridKey);
  // Les genres alimentent le filtre comme le regroupement : ceux qui manquent
  // sont récupérés une fois puis écrits dans la bibliothèque.
  useLibraryGenres(entries, initialTmdbKey, true, applyGenres);
  // Onglet Mangas prêt avant d'y passer : sinon il s'afficherait vide le temps
  // de lire le store, en pleine transition.
  useEffect(() => {
    void prefetchMangaLibrary();
    void loadMangaPrefs();
    void loadMangaCategories();
  }, []);
  // Flushe l'écriture en attente quand on quitte la page.
  useEffect(() => flushLibrary, []);

  // La barre de recherche et les filtres restent accessibles au défilement,
  // posés juste sous le header.
  const {
    headerRef,
    barRef,
    offset: barTop,
    stuck: barStuck,
  } = useStickyBar<HTMLDivElement, HTMLDivElement>(8, tab);

  const [matching, setMatching] = useState<TmdbMatchTarget | null>(null);
  // Fiche C411 ouverte par-dessus une série : recherche d'épisodes manquants.
  const [findMore, setFindMore] = useState<TmdbItem | null>(null);
  // Fiche plein écran ouverte (série ou titre seul).
  const {
    subject: titleSubject,
    expandedHash,
    expandedGroupId,
    setExpandedGroupId,
    ready: titleReady,
    open: openTitle,
    close: closeTitle,
    hoverProps,
  } = useTitleTransition(entries, tmdbKey);
  const openEntry = useCallback((hash: string) => openTitle(hash, null), [openTitle]);
  const openGroup = useCallback((groupId: number) => openTitle(null, groupId), [openTitle]);
  const receded = titleSubject !== null;

  const { likedKeys } = useLikes();
  // Badge « Dans la bibliothèque » des suggestions de la fiche.
  const ownedKeys = useMemo(() => ownedTmdbKeys(entries), [entries]);
  const { sendingHash, libraryHash, debridModal, setDebridModal, sendToDebrid } = useSendToDebrid({
    getC411Key,
    getAllDebridKey,
    onOpenLibrary: (item, infoHash) => {
      setFindMore(null);
      if (item.mediaType === "tv") openTitle(null, item.id);
      else openTitle(infoHash, null);
    },
  });

  // Fiche pré-sélectionnée (action "Voir" d'un toast d'ajout) : on attend la fin
  // de la transition d'entrée de la page avant d'ouvrir la modale, sinon les
  // deux animations se chevauchent et l'ouverture paraît précipitée.
  useEffect(() => {
    if (!initialExpandedHash && initialExpandedGroupId == null) return;
    const timer = setTimeout(() => {
      openTitle(initialExpandedHash ?? null, initialExpandedGroupId ?? null);
    }, 420);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Escape : retour à l'accueil, sauf si une modale est ouverte (elle gère
  // elle-même sa fermeture sur Escape).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // defaultPrevented : un menu déroulant vient de se fermer sur Escape.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (debridModal) {
        setDebridModal(null);
        return;
      }
      if (findMore) {
        setFindMore(null);
        return;
      }
      if (titleSubject || matching || naming) return;
      if (mangaBusy) return;
      onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [titleSubject, matching, naming, mangaBusy, findMore, debridModal, setDebridModal, onBack]);

  const selectedHashes = () => selectedItemHashes(view.displayItems, selection.selected);

  const controls: LibraryCardControls = {
    debrid,
    magnets,
    simple,
    autoWatchOnPlay: appPrefs.autoWatchOnPlay,
    expandedHash,
    expandedGroupId,
    openEntry,
    openGroup,
    onEnrich: tmdbKey
      ? (entry) => setMatching({ kind: "entry", infoHash: entry.infoHash })
      : undefined,
  };

  const bar = { ref: barRef, top: barTop, stuck: barStuck };
  const tabs = (
    <LibraryTabs
      tab={tab}
      onSwitch={(next) => switchTab(next === "manga" ? "next" : "previous", () => setTab(next))}
    />
  );

  return (
    <main className="relative flex min-h-screen flex-col bg-[#f4f6fc] bg-[radial-gradient(ellipse_70%_45%_at_50%_20%,_#d7e0fb_0%,_#edf1fa_45%,_#fafbfe_75%)] dark:bg-black dark:bg-[radial-gradient(ellipse_70%_45%_at_50%_20%,_#0c1d56_0%,_#04091a_45%,_#000000_75%)]">
      {/* Hors du bloc qui recule : une transformation y casserait le fond fixe. */}
      {tab === "media" && <LibraryAmbience posterOf={hero.posterOf} poster={hero.poster} />}

      {/* Recul façon modale iOS sous la fiche, centré sur la partie visible de
      la page. Le survol d'une carte précharge sa fiche. */}
      <motion.div
        {...hoverProps}
        initial={false}
        animate={{ scale: receded ? RECEDE_SCALE : 1 }}
        transition={RECEDE_TRANSITION}
        style={{ transformOrigin: `50% ${window.scrollY + window.innerHeight / 2}px` }}
        className="relative flex flex-1 flex-col"
      >
        {/* Header */}
        {/* inert : la grille reste montée sous la fiche plein écran, hors d'atteinte
      du clavier. */}
        <PageHeader
          ref={headerRef}
          inert={titleSubject !== null}
          title="Ma bibliothèque"
          onBack={onBack}
          entrance
          zIndex="z-30"
          menu={
            <AppMenu
              currentPage="library"
              onNavigate={onNavigate}
              onBack={onBack}
              hasPendingUpdate={hasPendingUpdate}
              onShowPendingUpdate={onShowPendingUpdate}
            />
          }
        />

        {tab === "media" && (
          <div inert={titleSubject !== null}>
            <AnimatePresence initial={false}>
              {heroTarget && !heroCollapsed && (
                <LibraryHero
                  key="hero"
                  hero={hero}
                  active={heroTarget}
                  controls={controls}
                  onOpen={openTitle}
                  onCollapse={() => display.change("resumeCollapsed", true)}
                  tmdbKey={tmdbKey}
                />
              )}
            </AnimatePresence>
          </div>
        )}

        {tab === "manga" ? (
          <LibraryMangaSection
            tabs={tabs}
            bar={bar}
            getC411Key={getC411Key}
            getAllDebridKey={getAllDebridKey}
            initialMangaId={pendingMangaId}
            onInitialConsumed={() => setPendingMangaId(null)}
            onDiscover={() => onNavigate("manga")}
            onBusyChange={setMangaBusy}
          />
        ) : (
          <div
            inert={titleSubject !== null}
            className="relative mx-auto w-full max-w-5xl flex-1 px-6 pt-6 pb-10 sm:px-8"
          >
            {heroTarget && heroCollapsed && (
              <LibraryHeroToggle
                kind={heroTarget.kind}
                count={hero.targets.length}
                onExpand={() => display.change("resumeCollapsed", false)}
              />
            )}
            <LibraryMediaTab
              tabs={tabs}
              bar={bar}
              view={view}
              query={query}
              onQueryChange={setQuery}
              display={display}
              categories={categories}
              selection={selection}
              controls={controls}
              onNavigate={onNavigate}
            />
          </div>
        )}
      </motion.div>

      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: receded ? 1 : 0 }}
        transition={RECEDE_TRANSITION}
        className="pointer-events-none fixed inset-0 z-[35] bg-black/35"
      />

      <AnimatePresence>
        {titleSubject && (
          <LibraryTitlePage
            key={
              titleSubject.kind === "group"
                ? `g${titleSubject.group.tmdbId}`
                : titleSubject.entry.infoHash
            }
            subject={titleSubject}
            ready={titleReady}
            onChange={replaceEntry}
            onRemove={dropEntry}
            onClose={closeTitle}
            debrid={debrid}
            simple={simple}
            autoWatchOnPlay={appPrefs.autoWatchOnPlay}
            tmdbKey={tmdbKey}
            onEnrichTmdb={
              tmdbKey
                ? () =>
                    setMatching(
                      titleSubject.kind === "group"
                        ? { kind: "group", tmdbId: titleSubject.group.tmdbId }
                        : { kind: "entry", infoHash: titleSubject.entry.infoHash },
                    )
                : undefined
            }
            onFindMore={
              tmdbKey && titleSubject.kind === "group"
                ? () => setFindMore(tmdbItemOf(titleSubject.group.tmdb))
                : undefined
            }
            overlayOpen={matching !== null || findMore !== null || debridModal !== null}
            ownedKeys={ownedKeys}
            likedKeys={likedKeys}
            onToggleLike={toggleLike}
            onOpenSuggestion={tmdbKey ? setFindMore : undefined}
            magnet={
              titleSubject.kind === "entry" ? magnets.magnetFor(titleSubject.entry) : undefined
            }
            onCancelDebrid={magnets.cancelDebrid}
            cancellingDebrid={
              titleSubject.kind === "entry" &&
              magnets.cancellingHash === titleSubject.entry.infoHash
            }
          />
        )}
      </AnimatePresence>

      <LibraryCategoryNaming categories={categories} />

      <AnimatePresence>
        {selection.active && (
          <LibrarySelectionBar
            count={countSelected(view.displayItems, selection.selected)}
            categories={categories.config.categories}
            onMarkWatched={() => selection.markWatched(true)}
            onMarkUnwatched={() => selection.markWatched(false)}
            onDelete={selection.remove}
            onCancel={selection.exit}
            onClassify={(dropId) => {
              categories.classify(selectedHashes(), dropId);
              selection.exit();
            }}
            onCreateCategoryWithSelection={() => categories.startCreate(selectedHashes())}
          />
        )}
      </AnimatePresence>

      <LibraryTmdbMatch
        target={matching}
        entries={entries}
        tmdbKey={tmdbKey}
        onClose={() => setMatching(null)}
        // Le groupe est identifié par son id TMDB : après changement, l'ancien
        // groupe n'existe plus, la fiche suit le nouveau.
        onGroupMatched={(meta) => setExpandedGroupId(meta.mediaType === "tv" ? meta.id : null)}
      />

      <AnimatePresence>
        {findMore && tmdbKey && (
          <DiscoverReleasesModal
            item={findMore}
            tmdbKey={tmdbKey}
            getC411Key={getC411Key}
            liked={likedKeys.has(`${findMore.mediaType}-${findMore.id}`)}
            inLibrary={ownedKeys.has(`${findMore.mediaType}-${findMore.id}`)}
            sendingHash={sendingHash}
            libraryHash={libraryHash}
            onToggleLike={toggleLike}
            onClose={() => setFindMore(null)}
            onSend={(occ, addToLibrary) => sendToDebrid(occ, findMore, addToLibrary)}
            onSearchTracker={onSearchTracker}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {debridModal && (
          <DebridFilesModal
            modal={debridModal}
            getAllDebridKey={getAllDebridKey}
            onClose={() => setDebridModal(null)}
          />
        )}
      </AnimatePresence>

      <BulkConfirmDialog
        pending={debrid.pendingBulk}
        onConfirm={debrid.confirmBulk}
        onCancel={debrid.cancelBulk}
      />
    </main>
  );
}
