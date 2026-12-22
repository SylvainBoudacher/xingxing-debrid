import { HeroPick } from "@/components/library/HeroPick";
import type { MangaHeroTarget } from "@/lib/mangaHero";
import { volumeLabel } from "@/lib/mangaShelf";
import { useVolumeCover } from "@/lib/useMangaCovers";

interface MangaHeroPickProps {
  target: MangaHeroTarget;
  selected: boolean;
  onSelect: () => void;
}

/** Vignette d'un manga en cours. */
export function MangaHeroPick({ target, selected, onSelect }: MangaHeroPickProps) {
  const { entry, next } = target;
  return (
    <HeroPick
      src={useVolumeCover(entry, next, 256)}
      shape="cover"
      title={entry.meta.title}
      detail={next && volumeLabel(next)}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
