import {
  DEFAULT_LIBRARY_PREFS,
  getCachedLibraryPrefs,
  loadLibraryPrefs,
  saveLibraryPref,
  type LibraryPrefs,
} from "@/lib/libraryPrefs";
import { useEffect, useMemo, useState } from "react";

function toggled(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** Réglages d'affichage de la bibliothèque, enregistrés à chaque changement. */
export function useLibraryDisplay() {
  // Réglages lus au lancement (splash) : le premier rendu est déjà le bon,
  // sans re-tri ni re-groupement visible. Le cache n'est vide que si la page
  // s'ouvre avant la fin de cette lecture : l'effet rattrape ce cas.
  const [cached] = useState(getCachedLibraryPrefs);
  const [prefs, setPrefs] = useState<LibraryPrefs>(cached ?? DEFAULT_LIBRARY_PREFS);

  useEffect(() => {
    if (cached === null) void loadLibraryPrefs().then(setPrefs);
  }, [cached]);

  function change<K extends keyof LibraryPrefs>(key: K, value: LibraryPrefs[K]) {
    setPrefs((prev) => ({ ...prev, [key]: value }));
    saveLibraryPref(key, value);
  }

  const genreFilter = useMemo(() => new Set(prefs.genres), [prefs.genres]);
  const collapsedBlocks = useMemo(() => new Set(prefs.collapsed), [prefs.collapsed]);

  return {
    prefs,
    change,
    genreFilter,
    toggleGenre: (name: string) => change("genres", toggled(prefs.genres, name)),
    clearGenres: () => change("genres", []),
    collapsedBlocks,
    toggleBlock: (key: string) => change("collapsed", toggled(prefs.collapsed, key)),
  };
}

export type LibraryDisplay = ReturnType<typeof useLibraryDisplay>;
