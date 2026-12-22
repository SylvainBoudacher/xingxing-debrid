import type { LibraryEntry } from "@/lib/library";
import { heroTargets, type HeroTarget } from "@/lib/libraryHero";
import { parseCardKey, subjectKey, subjectTmdb } from "@/lib/libraryTitle";
import { getCachedResume, subscribeResume } from "@/lib/resumeWatch";
import { useSeriesFolders } from "@/lib/useSeriesFolderConfig";
import { useMemo, useState, useSyncExternalStore } from "react";

function ambienceUrl(posterPath: string | null | undefined): string | null {
  return posterPath ? `https://image.tmdb.org/t/p/w92${posterPath}` : null;
}

/** Titres mis en avant en haut de la bibliothèque, et celui affiché en grand. */
export function useLibraryHero(entries: LibraryEntry[]) {
  const refs = useSyncExternalStore(subscribeResume, getCachedResume);
  const folders = useSeriesFolders();
  const targets = useMemo(() => heroTargets(entries, refs, folders), [entries, refs, folders]);
  const [selected, select] = useState<string | null>(null);
  // Une série terminée quitte la liste : la première prend sa place.
  const active: HeroTarget | null =
    targets.find((t) => subjectKey(t.subject) === selected) ?? targets[0] ?? null;

  return {
    targets,
    active,
    select,
    poster: ambienceUrl(active && subjectTmdb(active.subject)?.posterPath),
    posterOf(key: string): string | null {
      const { hash, groupId } = parseCardKey(key);
      const entry = entries.find((e) =>
        hash !== null ? e.infoHash === hash : e.tmdb?.mediaType === "tv" && e.tmdb.id === groupId,
      );
      return ambienceUrl(entry?.tmdb?.posterPath);
    },
  };
}

export type LibraryHeroState = ReturnType<typeof useLibraryHero>;
