import { removeWithUndo, setEntriesWatched } from "@/lib/libraryActions";
import { countTitles } from "@/lib/libraryView";
import { useState } from "react";

/** Sélection multiple de la vue grille, par infoHash. */
export function useLibrarySelection() {
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());

  function toggle(hashes: string[]) {
    setSelected((prev) => {
      const next = new Set(prev);
      const allSelected = hashes.every((h) => next.has(h));
      for (const h of hashes) {
        if (allSelected) next.delete(h);
        else next.add(h);
      }
      return next;
    });
  }

  function exit() {
    setActive(false);
    setSelected(new Set());
  }

  function remove() {
    removeWithUndo(selected, (removed) => {
      const count = countTitles(removed);
      const plural = count > 1 ? "s" : "";
      return `${count} titre${plural} supprimé${plural}`;
    });
    setSelected(new Set());
  }

  return {
    active,
    selected,
    start: () => setActive(true),
    exit,
    toggle,
    markWatched: (value: boolean) => setEntriesWatched(selected, value),
    remove,
  };
}

export type LibrarySelection = ReturnType<typeof useLibrarySelection>;
