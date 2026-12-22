import { ToolbarTip } from "@/components/library/ToolbarTip";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { LibraryCounts } from "@/lib/library";
import type { LibraryFilter, LibraryLayout } from "@/lib/libraryPrefs";
import { CheckSquare, LayoutGrid, List, Search } from "lucide-react";
import type { ReactNode, Ref } from "react";

const FILTERS: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "todo", label: "À voir" },
  { id: "done", label: "Vu" },
];

interface LibraryToolbarProps {
  /** Bascule films et séries / mangas, en tête de barre. */
  tabs: ReactNode;
  barRef: Ref<HTMLDivElement>;
  top: number;
  stuck: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  filter: LibraryFilter;
  counts: LibraryCounts;
  onFilterChange: (filter: LibraryFilter) => void;
  layout: LibraryLayout;
  onLayoutChange: (layout: LibraryLayout) => void;
  selectMode: boolean;
  onToggleSelect: () => void;
  displayMenu: ReactNode;
}

// Recherche + filtres : collés sous le header, pour rester à portée sans
// remonter en haut d'une grosse bibliothèque. Une fois accrochés, ils prennent
// l'aspect d'une carte flottante (verre + ombre) ; posés, ils se fondent dans la
// page. Le padding et la bordure existent dans les deux états (-mx compensé)
// pour que rien ne bouge à la bascule. Le z-index dépasse celui des pastilles
// des jaquettes (z-10), qui sinon défileraient par-dessus.
export function LibraryToolbar({
  tabs,
  barRef,
  top,
  stuck,
  query,
  onQueryChange,
  filter,
  counts,
  onFilterChange,
  layout,
  onLayoutChange,
  selectMode,
  onToggleSelect,
  displayMenu,
}: LibraryToolbarProps) {
  return (
    <div
      ref={barRef}
      style={{ top }}
      className={`sticky z-20 -mx-3 mb-4 rounded-2xl border p-3 transition-[background-color,border-color,box-shadow] duration-200 ${
        stuck
          ? "border-black/10 bg-white/70 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70"
          : "border-transparent"
      }`}
    >
      <TooltipProvider delayDuration={200} disableHoverableContent>
        <div className="flex items-center gap-2.5">
          {tabs}

          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Rechercher un titre..."
              className="h-9 w-full rounded-full border border-black/10 bg-white/70 pr-3 pl-9 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-indigo-400 dark:border-white/10 dark:bg-zinc-900/60 dark:text-white dark:placeholder:text-zinc-400"
            />
          </div>

          <div className="flex flex-none items-center rounded-full bg-black/5 p-0.5 dark:bg-white/10">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => onFilterChange(f.id)}
                className={`flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === f.id
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-white"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                }`}
              >
                {f.label}
                <span className="opacity-65">{counts[f.id]}</span>
              </button>
            ))}
          </div>

          {layout === "grid" && (
            <ToolbarTip label="Sélection multiple" hint="Cocher plusieurs titres à la fois">
              <button
                onClick={onToggleSelect}
                aria-label="Sélection multiple"
                aria-pressed={selectMode}
                className={`flex h-9 w-9 flex-none items-center justify-center rounded-full transition-colors ${
                  selectMode
                    ? "bg-indigo-600 text-white"
                    : "bg-black/5 text-zinc-600 hover:bg-black/10 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
                }`}
              >
                <CheckSquare className="h-4 w-4" />
              </button>
            </ToolbarTip>
          )}

          {displayMenu}

          <div className="flex flex-none items-center rounded-full bg-black/5 p-0.5 dark:bg-white/10">
            {(
              [
                ["list", List],
                ["grid", LayoutGrid],
              ] as const
            ).map(([id, Icon]) => (
              <ToolbarTip key={id} label={id === "list" ? "Vue liste" : "Vue grille"}>
                <button
                  onClick={() => onLayoutChange(id)}
                  aria-pressed={layout === id}
                  aria-label={id === "list" ? "Vue liste" : "Vue grille"}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                    layout === id
                      ? "bg-white text-indigo-600 shadow-sm dark:bg-zinc-700 dark:text-indigo-300"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              </ToolbarTip>
            ))}
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
