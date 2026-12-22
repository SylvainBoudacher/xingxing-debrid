import { HeroPick } from "@/components/library/HeroPick";
import type { HeroTarget } from "@/lib/libraryHero";
import { episodeLabel } from "@/lib/library";
import { subjectTitle } from "@/lib/libraryTitle";
import { useHeroMedia } from "@/lib/useHeroMedia";

interface LibraryHeroPickProps {
  target: HeroTarget;
  selected: boolean;
  simple: boolean;
  onSelect: () => void;
  tmdbKey?: string;
}

/** Vignette d'une série en cours. */
export function LibraryHeroPick({
  target,
  selected,
  simple,
  onSelect,
  tmdbKey,
}: LibraryHeroPickProps) {
  const { stillPath, tmdb } = useHeroMedia(target, tmdbKey);
  const path = stillPath ?? tmdb?.posterPath;
  return (
    <HeroPick
      src={path ? `https://image.tmdb.org/t/p/w300${path}` : null}
      shape="still"
      title={subjectTitle(target.subject, simple)}
      detail={target.next && episodeLabel(target.next.file.name)}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
