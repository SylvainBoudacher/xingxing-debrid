import type { LibraryEntry } from "@/lib/library";
import { heroTargets, type HeroTarget } from "@/lib/libraryHero";
import { subjectKey, subjectTmdb } from "@/lib/libraryTitle";
import { getCachedResume, subscribeResume } from "@/lib/resumeWatch";
import { useSeriesFolders } from "@/lib/useSeriesFolderConfig";
import { useMemo, useState, useSyncExternalStore } from "react";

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
    posterPath: active ? (subjectTmdb(active.subject)?.posterPath ?? null) : null,
  };
}

export type LibraryHeroState = ReturnType<typeof useLibraryHero>;
