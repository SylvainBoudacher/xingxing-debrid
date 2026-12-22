import type { HeroTarget } from "@/lib/libraryHero";
import { subjectTmdb } from "@/lib/libraryTitle";
import { useTmdbDetail, useTmdbSeasons } from "@/lib/useTitleTmdb";
import { useMemo } from "react";

/** Images et textes TMDB d'un titre mis en avant. */
export function useHeroMedia({ subject, next }: HeroTarget, tmdbKey: string | undefined) {
  const tmdb = subjectTmdb(subject);
  const detail = useTmdbDetail(tmdb, tmdbKey);
  const tvId = tmdb?.mediaType === "tv" ? tmdb.id : null;
  const season = next?.season ?? null;
  const seasons = useMemo(() => (season !== null ? [season] : []), [season]);
  const loaded = useTmdbSeasons(tvId, seasons, tmdbKey);
  const number = next?.episode ?? null;
  const episode = season !== null && number !== null ? loaded.get(season)?.get(number) : undefined;

  return {
    tmdb,
    episode,
    backdropPath: detail?.backdrop_path ?? null,
    stillPath: episode?.still_path ?? detail?.backdrop_path ?? null,
  };
}
