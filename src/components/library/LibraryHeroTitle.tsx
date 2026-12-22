import { FadeImage } from "@/components/FadeImage";
import type { TmdbMeta } from "@/lib/library";
import { useTmdbLogo } from "@/lib/useTitleTmdb";
import { useState } from "react";

interface LibraryHeroTitleProps {
  title: string;
  tmdb?: TmdbMeta;
  tmdbKey?: string;
}

/** Logo du titre, ou son nom en toutes lettres quand TMDB n'a pas de logo. */
export function LibraryHeroTitle({ title, tmdb, tmdbKey }: LibraryHeroTitleProps) {
  const logo = useTmdbLogo(tmdb, tmdbKey);
  const [failed, setFailed] = useState(false);

  if (logo === undefined) return null;
  if (logo === null || failed)
    return (
      <h2 className="mb-3 line-clamp-2 text-4xl leading-tight font-bold tracking-tight">{title}</h2>
    );
  return (
    <h2 className="mb-4">
      {/* Halo clair : détache un logo noir du bandeau sombre. */}
      <FadeImage
        src={`https://image.tmdb.org/t/p/w500${logo}`}
        alt={title}
        draggable={false}
        onError={() => setFailed(true)}
        className="max-h-28 max-w-80 object-contain object-left-bottom drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]"
      />
    </h2>
  );
}
