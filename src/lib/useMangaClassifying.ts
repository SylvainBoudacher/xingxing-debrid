import { useMangaCategories } from "@/lib/useMangaCategories";
import { useState } from "react";

// Saisie du nom d'une catégorie : création (avec ou sans sélection à ranger) ou
// renommage.
type CategoryNaming =
  { mode: "create"; withSelection: boolean } | { mode: "rename"; id: string; name: string };

/** Catégories manga et rangement par sélection. */
export function useMangaClassifying(mangaIds: Set<string>) {
  const categories = useMangaCategories(mangaIds);
  const [selectMode, setSelectMode] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [naming, setNaming] = useState<CategoryNaming | null>(null);

  function exitSelect() {
    setSelectMode(false);
    setPicked(new Set());
  }

  return {
    categories,
    selectMode,
    picked,
    naming,
    setNaming,
    exitSelect,
    toggleSelect: () => (selectMode ? exitSelect() : setSelectMode(true)),
    togglePicked(mangaId: string) {
      setPicked((prev) => {
        const next = new Set(prev);
        if (!next.delete(mangaId)) next.add(mangaId);
        return next;
      });
    },
    classify(categoryId: string) {
      categories.classify([...picked], categoryId);
      exitSelect();
    },
    confirmName(name: string) {
      if (naming?.mode === "rename") categories.rename(naming.id, name);
      if (naming?.mode === "create") {
        categories.create(name, naming.withSelection ? [...picked] : []);
        if (naming.withSelection) exitSelect();
      }
      setNaming(null);
    },
  };
}

export type MangaClassifying = ReturnType<typeof useMangaClassifying>;
