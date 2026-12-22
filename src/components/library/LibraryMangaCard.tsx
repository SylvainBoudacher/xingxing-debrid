import { PosterCaption } from "@/components/library/PosterCaption";
import { mangaProgress, type MangaEntry } from "@/lib/mangaLibrary";
import { isFullyRead } from "@/lib/mangaSections";
import { mangaStatus } from "@/lib/posterStatus";
import { coverUrl } from "@/lib/services/mangadex";
import { Check, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { memo, useEffect, useState } from "react";

interface LibraryMangaCardProps {
  entry: MangaEntry;
  onOpen: () => void;
  /** Mode sélection : la carte affiche sa case au lieu de son survol habituel. */
  selectMode: boolean;
  selected: boolean;
  // Suppression directe au survol (retire l'oeuvre de la bibliothèque).
  onRemove: () => void;
}

/** Couverture d'un manga de la bibliothèque. */
export const LibraryMangaCard = memo(function LibraryMangaCard({
  entry,
  onOpen,
  selectMode,
  selected,
  onRemove,
}: LibraryMangaCardProps) {
  const { title, coverFileName, year } = entry.meta;
  const cover = coverFileName ? coverUrl(entry.mangaId, coverFileName, 256) : null;
  const { read, total } = mangaProgress(entry);
  const whole = isFullyRead(entry);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!confirmDelete) return;
    const t = setTimeout(() => setConfirmDelete(false), 3000);
    return () => clearTimeout(t);
  }, [confirmDelete]);

  return (
    <motion.button
      layout
      layoutId={entry.mangaId}
      data-title-key={entry.mangaId}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      onMouseLeave={() => setConfirmDelete(false)}
      className="group relative block w-full min-w-0 cursor-pointer self-start text-left"
    >
      <div className="relative aspect-[2/3]">
        <div
          className={`relative h-full overflow-hidden rounded-xl bg-zinc-200 ring-2 transition-[box-shadow,ring-color] duration-200 dark:bg-zinc-900 ${
            selectMode && selected
              ? "ring-indigo-500"
              : "ring-black/8 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] hover:ring-indigo-400/50 dark:ring-white/10 dark:hover:ring-indigo-400/40"
          }`}
        >
          {cover ? (
            <img
              src={cover}
              alt={title}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`block h-full w-full object-cover transition-[filter] duration-300 ${whole ? "brightness-[0.72] saturate-[0.55]" : "group-hover:brightness-105"}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/25 via-zinc-200 to-zinc-300 px-3 text-center text-xs font-medium text-zinc-700 dark:from-indigo-500/20 dark:via-zinc-800 dark:to-zinc-900 dark:text-zinc-200">
              <span className="line-clamp-4">{title}</span>
            </div>
          )}

          {selectMode && (
            <span
              className={`absolute top-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 shadow backdrop-blur-sm ${
                selected
                  ? "border-indigo-500 bg-indigo-500 text-white"
                  : "border-white/80 bg-black/40"
              }`}
            >
              {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
          )}

          {whole && !selectMode && (
            <span className="absolute top-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          )}

          {!selectMode && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                if (confirmDelete) onRemove();
                else setConfirmDelete(true);
              }}
              title={confirmDelete ? "Confirmer la suppression" : "Retirer de la bibliothèque"}
              className={`absolute top-1.5 right-1.5 z-10 flex h-6 items-center justify-center gap-1 rounded-full text-white opacity-0 shadow transition-opacity group-hover:opacity-100 focus:opacity-100 ${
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
        detail={mangaStatus(read, total) ?? (entry.pending ? "Débridage en cours" : year)}
        ratio={total > 0 ? read / total : 0}
      />
    </motion.button>
  );
});
