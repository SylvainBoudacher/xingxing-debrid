import type { MangaEntry } from "@/lib/mangaLibrary";
import {
  DEFAULT_MANGA_PREFS,
  getCachedMangaPrefs,
  loadMangaPrefs,
  saveMangaPref,
  type MangaPrefs,
} from "@/lib/mangaPrefs";
import { mangaCounts, visibleMangas } from "@/lib/mangaSections";
import { useCallback, useEffect, useMemo, useState } from "react";

/** Recherche et réglages d'affichage de l'onglet Mangas, et leur résultat. */
export function useMangaDisplay(entries: MangaEntry[]) {
  const [prefs, setPrefs] = useState<MangaPrefs>(
    () => getCachedMangaPrefs() ?? DEFAULT_MANGA_PREFS,
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    void loadMangaPrefs().then(setPrefs);
  }, []);

  const change = useCallback(<K extends keyof MangaPrefs>(key: K, value: MangaPrefs[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
    saveMangaPref(key, value);
  }, []);

  const { filter, sort } = prefs;
  const counts = useMemo(() => mangaCounts(entries), [entries]);
  const visible = useMemo(
    () => visibleMangas(entries, filter, query, sort),
    [entries, filter, query, sort],
  );

  return { prefs, change, query, setQuery, counts, visible };
}

export type MangaDisplay = ReturnType<typeof useMangaDisplay>;
