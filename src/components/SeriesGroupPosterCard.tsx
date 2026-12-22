import { PosterCaption } from "@/components/library/PosterCaption";
import { PosterStack } from "@/components/library/PosterStack";
import {
  groupIsWholeWatched,
  groupProgressRatio,
  groupSeasons,
  groupTotalCount,
  groupWatchedCount,
  type SeriesGroup,
} from "@/lib/library";
import { seriesStatus } from "@/lib/posterStatus";
import { Check, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { memo, useEffect, useState } from "react";

interface SeriesGroupPosterCardProps {
  group: SeriesGroup;
  expanded: boolean;
  onToggle: () => void;
  // Suppression directe au survol (retire toute la série de la bibliothèque).
  onRemove?: () => void;
  // Mode sélection multiple : le clic coche la série au lieu de l'ouvrir.
  selectMode?: boolean;
  selected?: boolean;
  // Identité partagée pour l'animation de position quand la carte change de
  // section (regroupement Type / Genre, filtre par genres).
  layoutId?: string;
}

export const SeriesGroupPosterCard = memo(function SeriesGroupPosterCard({
  group,
  expanded,
  onToggle,
  onRemove,
  selectMode = false,
  selected = false,
  layoutId,
}: SeriesGroupPosterCardProps) {
  const whole = groupIsWholeWatched(group);
  const ratio = groupProgressRatio(group);
  const watched = groupWatchedCount(group);
  const total = groupTotalCount(group);
  const title = group.tmdb.title;
  const seasons = groupSeasons(group).length;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const active = expanded || (selectMode && selected);

  useEffect(() => {
    if (!confirmDelete) return;
    const t = setTimeout(() => setConfirmDelete(false), 3000);
    return () => clearTimeout(t);
  }, [confirmDelete]);

  return (
    <motion.button
      layout
      layoutId={layoutId}
      data-title-key={`g${group.tmdbId}`}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onToggle}
      onMouseLeave={() => setConfirmDelete(false)}
      // pt-3.5 : place des jaquettes empilées qui dépassent en haut, réservée sur
      // toutes les cartes pour que les rangées restent alignées.
      className="group relative block w-full min-w-0 cursor-pointer self-start pt-3.5 text-left"
    >
      <div className="relative aspect-[2/3]">
        {group.tmdb.posterPath && (
          <PosterStack
            src={`https://image.tmdb.org/t/p/w342${group.tmdb.posterPath}`}
            count={seasons}
          />
        )}
        <div
          className={`relative h-full overflow-hidden rounded-xl ring-2 transition-[box-shadow,ring-color] duration-200 ${
            active
              ? "ring-indigo-500"
              : "ring-black/8 dark:ring-white/10 hover:ring-indigo-400/50 dark:hover:ring-indigo-400/40 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)]"
          }`}
        >
          {group.tmdb.posterPath ? (
            <img
              src={`https://image.tmdb.org/t/p/w342${group.tmdb.posterPath}`}
              alt={title}
              width={342}
              height={513}
              loading="lazy"
              decoding="async"
              // Sans ceci, le WebView démarre son propre glisser d'image et vole le geste.
              draggable={false}
              className={`block h-full w-full object-cover transition-[filter] duration-300 ${whole ? "brightness-[0.72] saturate-[0.55]" : "group-hover:brightness-105"}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-indigo-500/25 via-zinc-200 to-zinc-300 px-3 text-center dark:from-indigo-500/20 dark:via-zinc-800 dark:to-zinc-900">
              <span className="line-clamp-4 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                {title}
              </span>
            </div>
          )}

          {/* Case de sélection (mode multi-sélection) */}
          {selectMode && (
            <span
              className={`absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 shadow backdrop-blur-sm ${
                selected
                  ? "border-indigo-500 bg-indigo-500 text-white"
                  : "border-white/80 bg-black/40"
              }`}
            >
              {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
          )}

          {whole && !selectMode && (
            <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          )}

          {seasons > 1 && (
            <span
              className={`absolute right-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm ${
                onRemove && !selectMode ? "transition-opacity group-hover:opacity-0" : ""
              }`}
            >
              {seasons} S
            </span>
          )}

          {/* Suppression directe au survol */}
          {onRemove && !selectMode && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                if (confirmDelete) onRemove();
                else setConfirmDelete(true);
              }}
              title={confirmDelete ? "Confirmer la suppression" : "Retirer de la bibliothèque"}
              className={`absolute right-1.5 top-1.5 z-10 flex h-6 items-center justify-center gap-1 rounded-full text-white opacity-0 shadow transition-opacity group-hover:opacity-100 focus:opacity-100 ${
                confirmDelete
                  ? "bg-red-500 px-2 text-[10px] font-semibold"
                  : "w-6 bg-red-500/85 hover:bg-red-500"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {confirmDelete && "Sûr ?"}
            </span>
          )}
        </div>
      </div>
      <PosterCaption
        title={title}
        detail={seriesStatus(watched, total, seasons) ?? group.tmdb.year}
        ratio={ratio}
      />
    </motion.button>
  );
});
