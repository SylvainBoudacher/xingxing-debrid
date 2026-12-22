import { PosterCaption } from "@/components/library/PosterCaption";
import { memo, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Clapperboard, Trash2 } from "lucide-react";
import { parseRelease } from "@/lib/parseRelease";
import {
  isSeries,
  isWholeWatched,
  progressRatio,
  watchedCount,
  totalCount,
  groupBySeason,
  videoFiles,
  type LibraryEntry,
} from "@/lib/library";
import { seriesStatus } from "@/lib/posterStatus";
import { MagnetProgress } from "@/components/MagnetProgress";
import type { MagnetEntry } from "@/lib/services/allDebrid";

interface LibraryPosterCardProps {
  entry: LibraryEntry;
  simple: boolean;
  expanded: boolean;
  onToggle: () => void;
  // Présent uniquement si l'entrée peut être complétée via TMDB.
  onEnrichTmdb?: () => void;
  // Suppression directe au survol (retire l'entrée de la bibliothèque).
  onRemove?: () => void;
  // Bascule « vu / non vu » directement au survol de la jacquette.
  onToggleWatched?: () => void;
  // Mode sélection multiple : le clic coche la carte au lieu de l'ouvrir.
  selectMode?: boolean;
  selected?: boolean;
  // Statut AllDebrid si le magnet est encore en cours de débridage.
  magnet?: MagnetEntry;
  onCancelDebrid?: (entry: LibraryEntry) => void;
  cancellingDebrid?: boolean;
  // Identité partagée pour l'animation de position quand la carte change de
  // section (regroupement Type / Genre, filtre par genres).
  layoutId?: string;
}

export const LibraryPosterCard = memo(function LibraryPosterCard({
  entry,
  simple,
  expanded,
  onToggle,
  onEnrichTmdb,
  onRemove,
  onToggleWatched,
  selectMode = false,
  selected = false,
  magnet,
  onCancelDebrid,
  cancellingDebrid,
  layoutId,
}: LibraryPosterCardProps) {
  const tmdb = entry.tmdb;
  const series = isSeries(entry);
  const whole = isWholeWatched(entry);
  const title = tmdb?.title ?? (simple ? parseRelease(entry.title).title : entry.title);
  const year = tmdb?.year ?? "";
  const status = series
    ? seriesStatus(watchedCount(entry), totalCount(entry), groupBySeason(videoFiles(entry)).length)
    : null;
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
      data-title-key={entry.infoHash}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onToggle}
      onMouseLeave={() => setConfirmDelete(false)}
      // pt-3.5 : place des jaquettes empilées qui dépassent en haut, réservée sur
      // toutes les cartes pour que les rangées restent alignées.
      className="group relative block w-full min-w-0 cursor-pointer self-start pt-3.5 text-left"
    >
      <div className="relative aspect-[2/3]">
        <div
          className={`relative h-full overflow-hidden rounded-xl ring-2 transition-[box-shadow,ring-color] duration-200 ${
            active
              ? "ring-indigo-500"
              : "ring-black/8 dark:ring-white/10 hover:ring-indigo-400/50 dark:hover:ring-indigo-400/40 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)]"
          }`}
        >
          {tmdb?.posterPath ? (
            <img
              src={`https://image.tmdb.org/t/p/w342${tmdb.posterPath}`}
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
              {onEnrichTmdb && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEnrichTmdb();
                  }}
                  className="flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-700 transition-colors hover:bg-indigo-500/25 dark:bg-indigo-500/20 dark:text-indigo-200"
                >
                  <Clapperboard className="h-3 w-3" />
                  Compléter via TMDB
                </span>
              )}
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

          {/* Pastille « vu » : cochage direct au survol de la jacquette */}
          {!selectMode &&
            (onToggleWatched ? (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatched();
                }}
                title={whole ? "Marquer comme non vu" : "Marquer comme vu"}
                className={`absolute left-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full text-white shadow backdrop-blur-sm transition-opacity ${
                  whole
                    ? "bg-emerald-500 hover:bg-emerald-600"
                    : "bg-black/40 opacity-0 hover:bg-emerald-500 group-hover:opacity-100 focus:opacity-100"
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
            ) : (
              whole && (
                <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )
            ))}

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

          {magnet && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-2.5 pt-8 pb-2">
              <MagnetProgress
                magnet={magnet}
                onPoster
                onCancel={onCancelDebrid && (() => onCancelDebrid(entry))}
                cancelling={cancellingDebrid}
              />
            </div>
          )}
        </div>
      </div>
      <PosterCaption
        title={title}
        detail={status ?? year}
        ratio={series ? progressRatio(entry) : 0}
      />
    </motion.button>
  );
});
