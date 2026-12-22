import { LibraryAmbience } from "@/components/library/LibraryAmbience";
import { LibraryHeroToggle } from "@/components/library/LibraryHeroToggle";
import { LibraryMangaCard } from "@/components/library/LibraryMangaCard";
import { MangaDisplayMenu } from "@/components/library/MangaDisplayMenu";
import { MangaHero } from "@/components/library/MangaHero";
import { ToolbarButton } from "@/components/library/ToolbarButton";
import { LibraryCategoryMenu } from "@/components/LibraryCategoryMenu";
import { LibraryCustomBar } from "@/components/LibraryCustomBar";
import { LibraryListNameModal } from "@/components/LibraryListNameModal";
import { LibraryToolbar } from "@/components/LibraryToolbar";
import { MangaBlocks } from "@/components/MangaBlocks";
import { MangaListRow } from "@/components/MangaListRow";
import { MangaSelectionBar } from "@/components/MangaSelectionBar";
import { UNCLASSIFIED } from "@/lib/mangaCategories";
import type { MangaEntry, MangaVolume } from "@/lib/mangaLibrary";
import type { MangaFilter, MangaGrouping } from "@/lib/mangaPrefs";
import { buildMangaBlocks, type MangaBlock } from "@/lib/mangaSections";
import type { MangaClassifying } from "@/lib/useMangaClassifying";
import type { MangaDisplay } from "@/lib/useMangaDisplay";
import { useMangaHero } from "@/lib/useMangaHero";
import { FolderPlus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useMemo, type ReactNode, type Ref } from "react";

const FILTERS: { id: MangaFilter; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "todo", label: "À lire" },
  { id: "done", label: "Lu" },
];

interface LibraryMangaTabProps {
  tabs: ReactNode;
  bar: { ref: Ref<HTMLDivElement>; top: number; stuck: boolean };
  entries: MangaEntry[];
  display: MangaDisplay;
  classifying: MangaClassifying;
  downloading: Set<string>;
  onRead: (mangaId: string, volume: MangaVolume) => void;
  onOpen: (mangaId: string) => void;
  onRemove: (mangaId: string) => void;
  onImport: () => void;
}

/** Onglet Mangas : lecture à reprendre, barre d'outils, catégories et titres. */
export function LibraryMangaTab({
  tabs,
  bar,
  entries,
  display,
  classifying,
  downloading,
  onRead,
  onOpen,
  onRemove,
  onImport,
}: LibraryMangaTabProps) {
  const { prefs, change, query, visible } = display;
  const { categories, selectMode, picked, naming, setNaming } = classifying;
  const { config } = categories;
  const hero = useMangaHero(entries);
  // Masqué pendant une recherche ou un filtre, comme côté films et séries.
  const target = !query && prefs.filter === "all" ? hero.active : null;
  const blocks = useMemo(
    () => buildMangaBlocks(visible, prefs.grouping, config),
    [visible, prefs.grouping, config],
  );

  // Quitter le mode Personnalisé ferme le rangement en cours : ses catégories
  // ne sont plus affichées.
  function changeGrouping(next: MangaGrouping) {
    change("grouping", next);
    if (next !== "category") classifying.exitSelect();
  }

  function renderItems(items: MangaEntry[]) {
    if (prefs.layout === "list")
      return (
        <div className="space-y-2">
          {items.map((entry) => (
            <MangaListRow
              key={entry.mangaId}
              entry={entry}
              selectMode={selectMode}
              selected={picked.has(entry.mangaId)}
              onToggleSelect={() => classifying.togglePicked(entry.mangaId)}
              onOpen={() => onOpen(entry.mangaId)}
              onRemove={() => onRemove(entry.mangaId)}
            />
          ))}
        </div>
      );
    return (
      <div className="grid grid-cols-3 gap-5 sm:grid-cols-4 lg:grid-cols-5">
        {items.map((entry) => (
          <LibraryMangaCard
            key={entry.mangaId}
            entry={entry}
            selectMode={selectMode}
            selected={picked.has(entry.mangaId)}
            onOpen={() =>
              selectMode ? classifying.togglePicked(entry.mangaId) : onOpen(entry.mangaId)
            }
            onRemove={() => onRemove(entry.mangaId)}
          />
        ))}
      </div>
    );
  }

  function blockMenu(block: MangaBlock) {
    if (block.key === UNCLASSIFIED) return null;
    const index = config.categories.findIndex((c) => c.id === block.key);
    return (
      <LibraryCategoryMenu
        onRename={() => setNaming({ mode: "rename", id: block.key, name: block.label ?? "" })}
        onDelete={() => categories.remove(block.key)}
        onMoveUp={() => categories.move(block.key, -1)}
        onMoveDown={() => categories.move(block.key, 1)}
        canMoveUp={index > 0}
        canMoveDown={index < config.categories.length - 1}
      />
    );
  }

  return (
    <>
      <LibraryAmbience posterOf={hero.posterOf} poster={hero.poster} />

      <AnimatePresence initial={false}>
        {target && !prefs.heroCollapsed && (
          <MangaHero
            key="hero"
            targets={hero.targets}
            active={target}
            downloading={downloading}
            onSelect={hero.select}
            onRead={onRead}
            onOpen={onOpen}
            onCollapse={() => change("heroCollapsed", true)}
          />
        )}
      </AnimatePresence>

      <div className="relative mx-auto w-full max-w-5xl flex-1 px-6 pt-6 pb-10 sm:px-8">
        {target && prefs.heroCollapsed && (
          <LibraryHeroToggle
            kind={target.kind}
            count={hero.targets.length}
            onExpand={() => change("heroCollapsed", false)}
          />
        )}

        <LibraryToolbar
          tabs={tabs}
          barRef={bar.ref}
          top={bar.top}
          stuck={bar.stuck}
          placeholder="Rechercher un manga..."
          query={query}
          onQueryChange={display.setQuery}
          filters={FILTERS}
          filter={prefs.filter}
          counts={display.counts}
          onFilterChange={(filter) => change("filter", filter)}
          layout={prefs.layout}
          onLayoutChange={(layout) => change("layout", layout)}
        >
          <ToolbarButton
            icon={FolderPlus}
            label="Importer des .cbz"
            hint="Ajouter des tomes depuis le disque"
            onClick={onImport}
          />
          <MangaDisplayMenu
            sort={prefs.sort}
            onSortChange={(sort) => change("sort", sort)}
            grouping={prefs.grouping}
            onGroupingChange={changeGrouping}
          />
        </LibraryToolbar>

        <div data-tab-view="content">
          <AnimatePresence>
            {prefs.grouping === "category" && (
              <LibraryCustomBar
                categoryCount={config.categories.length}
                selectMode={selectMode}
                onCreate={() => setNaming({ mode: "create", withSelection: false })}
                onToggleSelect={classifying.toggleSelect}
              />
            )}
          </AnimatePresence>

          {visible.length === 0 ? (
            <p className="py-16 text-center text-sm text-zinc-500">Aucun manga ne correspond.</p>
          ) : (
            <MangaBlocks blocks={blocks} blockMenu={blockMenu}>
              {renderItems}
            </MangaBlocks>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectMode && (
          <MangaSelectionBar
            count={picked.size}
            categories={config.categories}
            onClassify={classifying.classify}
            onCreateCategoryWithSelection={() => setNaming({ mode: "create", withSelection: true })}
            onCancel={classifying.exitSelect}
          />
        )}

        {naming && (
          <LibraryListNameModal
            title={naming.mode === "create" ? "Nouvelle catégorie" : "Renommer la catégorie"}
            initialName={naming.mode === "rename" ? naming.name : ""}
            confirmLabel={naming.mode === "create" ? "Créer" : "Renommer"}
            onConfirm={classifying.confirmName}
            onClose={() => setNaming(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
