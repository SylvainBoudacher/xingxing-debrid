import { FadeImage } from "@/components/FadeImage";
import { HeroFrame } from "@/components/library/HeroFrame";
import { MangaHeroInfo } from "@/components/library/MangaHeroInfo";
import { MangaHeroPick } from "@/components/library/MangaHeroPick";
import type { MangaHeroTarget } from "@/lib/mangaHero";
import type { MangaVolume } from "@/lib/mangaLibrary";
import { coverUrl } from "@/lib/services/mangadex";

interface MangaHeroProps {
  targets: MangaHeroTarget[];
  active: MangaHeroTarget;
  /** Tomes en cours de téléchargement, clés `volumeKey`. */
  downloading: Set<string>;
  onSelect: (mangaId: string) => void;
  onRead: (mangaId: string, volume: MangaVolume) => void;
  onOpen: (mangaId: string) => void;
  onCollapse: () => void;
}

/** Manga à reprendre (ou dernier ajout) en grand, sur toute la largeur. */
export function MangaHero({
  targets,
  active,
  downloading,
  onSelect,
  onRead,
  onOpen,
  onCollapse,
}: MangaHeroProps) {
  const { mangaId, meta } = active.entry;
  return (
    <HeroFrame
      label={active.kind === "resume" ? "Reprendre" : "Ajouté récemment"}
      // Pas de bandeau large chez MangaDex : la couverture floutée en tient lieu.
      backdrop={
        meta.coverFileName && (
          <FadeImage
            key={mangaId}
            src={coverUrl(mangaId, meta.coverFileName, 256)}
            alt=""
            decoding="async"
            className="h-full w-full scale-125 object-cover object-[center_30%] blur-2xl"
          />
        )
      }
      picks={
        targets.length > 1 &&
        targets.map((target) => (
          <MangaHeroPick
            key={target.entry.mangaId}
            target={target}
            selected={target.entry.mangaId === mangaId}
            onSelect={() => onSelect(target.entry.mangaId)}
          />
        ))
      }
      onCollapse={onCollapse}
    >
      <MangaHeroInfo
        key={mangaId}
        target={active}
        downloading={downloading}
        onRead={onRead}
        onOpen={() => onOpen(mangaId)}
      />
    </HeroFrame>
  );
}
