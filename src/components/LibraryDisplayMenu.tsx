import { DisplayMenuChoice } from "@/components/library/DisplayMenuChoice";
import { DisplayMenuSection } from "@/components/library/DisplayMenuSection";
import { ToolbarTip } from "@/components/library/ToolbarTip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { POSTER_SIZES } from "@/lib/libraryPosterSize";
import type { LibraryPosterSize, LibrarySort } from "@/lib/libraryPrefs";
import type { GenreOption, GroupMode } from "@/lib/librarySections";
import {
  ArrowDownUp,
  Check,
  Layers,
  ListFilter,
  Scaling,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useRef } from "react";

export const SORTS: { id: LibrarySort; label: string }[] = [
  { id: "manual", label: "Manuel" },
  { id: "recent", label: "Plus récents" },
  { id: "title", label: "Titre (A-Z)" },
  { id: "size", label: "Taille" },
  { id: "progress", label: "À finir" },
];

export const GROUP_MODES: { id: GroupMode; label: string; hint: string }[] = [
  { id: "none", label: "Aucun", hint: "Aucun regroupement" },
  { id: "type", label: "Type", hint: "Séparer films / séries" },
  { id: "genre", label: "Genre", hint: "Grouper par genre (films et séries séparés)" },
  { id: "category", label: "Personnalisé", hint: "Vos catégories, rangées au glisser-déposer" },
];

// Écart avec le bouton et avec le bas de la fenêtre.
const MENU_MARGIN = 20;

interface LibraryDisplayMenuProps {
  sort: LibrarySort;
  onSortChange: (sort: LibrarySort) => void;
  grouping: GroupMode;
  onGroupingChange: (grouping: GroupMode) => void;
  /** Absent en vue liste : la taille ne concerne que les jaquettes de la grille. */
  posterSize?: LibraryPosterSize;
  onPosterSizeChange: (size: LibraryPosterSize) => void;
  genreOptions: GenreOption[];
  genreFilter: Set<string>;
  onToggleGenre: (name: string) => void;
  onClearGenres: () => void;
}

// Tri, regroupement et genres réunis dans un seul menu : la barre d'outils ne
// garde que ce qui se manipule en un clic (filtres, sélection, vue).
export function LibraryDisplayMenu({
  sort,
  onSortChange,
  grouping,
  onGroupingChange,
  posterSize,
  onPosterSizeChange,
  genreOptions,
  genreFilter,
  onToggleGenre,
  onClearGenres,
}: LibraryDisplayMenuProps) {
  // Mis en avant seulement quand un genre filtre la bibliothèque : le
  // regroupement, lui, ne cache aucun titre.
  const active = genreFilter.size > 0;
  const triggerRef = useRef<HTMLButtonElement>(null);

  // La barre d'outils peut être en bas de l'écran, sous le grand visuel : la
  // page défile de ce qui manque pour que le menu s'ouvre en entier dessous.
  const revealBelow = useCallback((menu: HTMLDivElement | null) => {
    if (!menu || !triggerRef.current) return;
    const { bottom } = triggerRef.current.getBoundingClientRect();
    const missing = bottom + menu.scrollHeight + MENU_MARGIN - window.innerHeight;
    if (missing > 0) window.scrollBy({ top: missing, behavior: "smooth" });
  }, []);

  return (
    <DropdownMenu>
      <ToolbarTip label="Affichage" hint="Tri, regroupement, taille et genres">
        <DropdownMenuTrigger asChild>
          <button
            ref={triggerRef}
            aria-label="Affichage : tri, regroupement et genres"
            className={`flex h-9 min-w-9 flex-none items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors ${
              active
                ? "bg-indigo-600 text-white"
                : "bg-black/5 text-zinc-600 hover:bg-black/10 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {genreFilter.size > 0 && (
              <span className="rounded-full bg-white/25 px-1.5 text-[10px] leading-4">
                {genreFilter.size}
              </span>
            )}
          </button>
        </DropdownMenuTrigger>
      </ToolbarTip>

      <DropdownMenuContent
        ref={revealBelow}
        align="end"
        // Toujours vers le bas, même le temps que la page défile.
        avoidCollisions={false}
        className="w-[34rem] divide-y p-0"
      >
        <div className="grid grid-cols-[2fr_3fr] divide-x">
          <DisplayMenuSection icon={ArrowDownUp} label="Trier par">
            <div className="-mx-2 space-y-0.5">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onSortChange(s.id)}
                  aria-pressed={sort === s.id}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    sort === s.id
                      ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                      : "text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10"
                  }`}
                >
                  {s.label}
                  {sort === s.id && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </DisplayMenuSection>

          <div className="divide-y">
            <DisplayMenuSection icon={Layers} label="Regrouper par">
              <DisplayMenuChoice
                options={GROUP_MODES}
                value={grouping}
                onChange={onGroupingChange}
              />
            </DisplayMenuSection>
            {posterSize && (
              <DisplayMenuSection icon={Scaling} label="Taille des jaquettes">
                <DisplayMenuChoice
                  options={POSTER_SIZES}
                  value={posterSize}
                  onChange={onPosterSizeChange}
                />
              </DisplayMenuSection>
            )}
          </div>
        </div>

        {genreOptions.length > 0 && (
          <DisplayMenuSection
            icon={ListFilter}
            label="Filtrer par genre"
            action={
              genreFilter.size > 0 && (
                <button
                  onClick={onClearGenres}
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                  Effacer
                </button>
              )
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {genreOptions.map((o) => (
                <Chip
                  key={o.name}
                  label={o.name}
                  count={o.count}
                  on={genreFilter.has(o.name)}
                  onClick={() => onToggleGenre(o.name)}
                />
              ))}
            </div>
          </DisplayMenuSection>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Chip({
  label,
  count,
  on,
  onClick,
}: {
  label: string;
  count: number;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition-colors ${
        on
          ? "bg-indigo-600 text-white"
          : "bg-black/5 text-zinc-600 hover:bg-black/10 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
      }`}
    >
      {label}
      <span className={on ? "text-indigo-200" : "text-zinc-400 dark:text-zinc-500"}>{count}</span>
    </button>
  );
}
