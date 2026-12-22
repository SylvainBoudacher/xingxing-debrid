import { FadeImage } from "@/components/FadeImage";
import { HeroActions } from "@/components/library/HeroActions";
import { volumeKey } from "@/components/mangaTitle/volumeActions";
import { isStarted, type MangaHeroTarget } from "@/lib/mangaHero";
import { mangaProgress, type MangaVolume } from "@/lib/mangaLibrary";
import { volumeLabel } from "@/lib/mangaShelf";
import { useVolumeCover } from "@/lib/useMangaCovers";
import { BookOpen } from "lucide-react";
import { motion } from "motion/react";

interface MangaHeroInfoProps {
  target: MangaHeroTarget;
  downloading: Set<string>;
  onRead: (mangaId: string, volume: MangaVolume) => void;
  onOpen: () => void;
}

/** Couverture du tome à lire, présentation et actions du manga mis en avant. */
export function MangaHeroInfo({ target, downloading, onRead, onOpen }: MangaHeroInfoProps) {
  const { entry, next } = target;
  const { meta } = entry;
  const cover = useVolumeCover(entry, next, 512);
  const { read, total } = mangaProgress(entry);
  const started = isStarted(entry);

  function heading(): string {
    if (!next) return "Ajouté récemment, débridage en cours";
    if (!started) return "Ajouté récemment, pas encore lu";
    if (next.lastPage === undefined) return volumeLabel(next);
    const pages = next.pageCount ? ` sur ${next.pageCount}` : "";
    return `${volumeLabel(next)}, page ${next.lastPage + 1}${pages}`;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      data-title-key={entry.mangaId}
      className="flex min-w-0 flex-1 items-end gap-6"
    >
      {cover && (
        <div className="aspect-[2/3] w-40 flex-none overflow-hidden rounded-xl bg-white/10 shadow-2xl ring-1 ring-white/15 lg:w-48">
          <FadeImage
            key={cover}
            src={cover}
            alt=""
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="max-w-lg min-w-0 flex-1">
        <h2 className="mb-2 line-clamp-2 text-3xl leading-tight font-bold tracking-tight lg:text-4xl">
          {meta.title}
        </h2>
        <p className="line-clamp-2 text-[17px] leading-snug font-semibold">{heading()}</p>
        {meta.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-white/85">{meta.description}</p>
        )}
        <HeroActions
          play={
            next && {
              label: started ? "Reprendre" : "Lire",
              hint: next.localPath ? "Ouvrir dans le lecteur" : "Télécharger puis ouvrir",
              icon: <BookOpen className="h-4 w-4" />,
              busy: downloading.has(volumeKey(next)),
              onClick: () => onRead(entry.mangaId, next),
            }
          }
          onOpen={onOpen}
          progress={{
            done: read,
            total,
            label: `${read} tome${read > 1 ? "s" : ""} sur ${total}`,
          }}
        />
      </div>
    </motion.div>
  );
}
