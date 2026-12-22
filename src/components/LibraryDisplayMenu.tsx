import { DisplayMenu } from "@/components/library/DisplayMenu";
import { DisplayMenuChoice } from "@/components/library/DisplayMenuChoice";
import { DisplayMenuSection } from "@/components/library/DisplayMenuSection";
import { DisplayMenuSort } from "@/components/library/DisplayMenuSort";
import { POSTER_SIZES } from "@/lib/libraryPosterSize";
import type { LibraryPosterSize, LibrarySort } from "@/lib/libraryPrefs";
import type { GenreOption, GroupMode } from "@/lib/librarySections";
import { Layers, ListFilter, Scaling, X } from "lucide-react";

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
  return (
    // Bouton mis en avant seulement quand un genre filtre la bibliothèque : le
    // regroupement, lui, ne cache aucun titre.
    <DisplayMenu
      hint="Tri, regroupement, taille et genres"
      activeCount={genreFilter.size}
      className="w-[34rem]"
    >
      <div className="grid grid-cols-[2fr_3fr] divide-x">
        <DisplayMenuSort options={SORTS} value={sort} onChange={onSortChange} />

        <div className="divide-y">
          <DisplayMenuSection icon={Layers} label="Regrouper par">
            <DisplayMenuChoice options={GROUP_MODES} value={grouping} onChange={onGroupingChange} />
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
    </DisplayMenu>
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
