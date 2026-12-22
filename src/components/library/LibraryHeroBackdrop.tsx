import { FadeImage } from "@/components/FadeImage";
import type { HeroTarget } from "@/lib/libraryHero";
import { useHeroMedia } from "@/lib/useHeroMedia";

interface LibraryHeroBackdropProps {
  target: HeroTarget;
  tmdbKey?: string;
}

/** Image large du titre, ou sa jaquette floutée quand TMDB n'en a pas. */
export function LibraryHeroBackdrop({ target, tmdbKey }: LibraryHeroBackdropProps) {
  const { backdropPath, tmdb } = useHeroMedia(target, tmdbKey);
  if (backdropPath)
    return (
      <FadeImage
        key={backdropPath}
        src={`https://image.tmdb.org/t/p/w1280${backdropPath}`}
        alt=""
        decoding="async"
        className="h-full w-full object-cover object-[center_22%]"
      />
    );
  if (!tmdb?.posterPath) return null;
  return (
    <FadeImage
      src={`https://image.tmdb.org/t/p/w342${tmdb.posterPath}`}
      alt=""
      decoding="async"
      className="h-full w-full scale-110 object-cover blur-2xl"
    />
  );
}
