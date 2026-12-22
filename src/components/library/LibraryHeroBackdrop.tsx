import { FadeImage } from "@/components/FadeImage";
import type { HeroTarget } from "@/lib/libraryHero";
import { useHeroMedia } from "@/lib/useHeroMedia";

interface LibraryHeroBackdropProps {
  target: HeroTarget;
  tmdbKey?: string;
}

/** Image large du titre, assombrie sous les textes et fondue vers la page. */
export function LibraryHeroBackdrop({ target, tmdbKey }: LibraryHeroBackdropProps) {
  const { backdropPath, tmdb } = useHeroMedia(target, tmdbKey);
  return (
    <div className="absolute inset-0 bg-[#0a0e1c] [mask-image:linear-gradient(to_top,transparent,black_7rem)]">
      {backdropPath ? (
        <FadeImage
          key={backdropPath}
          src={`https://image.tmdb.org/t/p/w1280${backdropPath}`}
          alt=""
          decoding="async"
          className="h-full w-full object-cover object-[center_22%]"
        />
      ) : (
        tmdb?.posterPath && (
          <FadeImage
            src={`https://image.tmdb.org/t/p/w342${tmdb.posterPath}`}
            alt=""
            decoding="async"
            className="h-full w-full scale-110 object-cover blur-2xl"
          />
        )
      )}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,5,14,0.88),rgba(3,5,14,0.5)_40%,rgba(3,5,14,0.12)_62%,rgba(3,5,14,0.62)_84%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#03050e]/75 to-transparent to-55%" />
    </div>
  );
}
