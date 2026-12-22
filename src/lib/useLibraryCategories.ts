import { loadLibrary } from "@/lib/library";
import {
  assignHashes,
  createCategory,
  deleteCategory,
  EMPTY_CATEGORIES,
  getCachedCategories,
  loadCategories,
  moveCategory,
  pruneCategories,
  renameCategory,
  saveCategories,
  UNCLASSIFIED,
  type CategoryConfig,
  type LibraryCategory,
} from "@/lib/libraryCategories";
import { useEffect, useState } from "react";
import { toast } from "sonner";

/** Modale de nom : création (avec les titres à y ranger) ou renommage. */
export type CategoryNaming =
  { mode: "create"; hashes: string[] } | { mode: "rename"; category: LibraryCategory };

/** Catégories personnalisées des films et séries. */
export function useLibraryCategories(onCreated: (hashes: string[]) => void) {
  const [config, setConfig] = useState<CategoryConfig>(
    () => getCachedCategories() ?? EMPTY_CATEGORIES,
  );
  const [naming, setNaming] = useState<CategoryNaming | null>(null);

  // Purge des références mortes au chargement seulement : pendant la session,
  // une suppression reste annulable, et son appartenance aux listes avec.
  useEffect(() => {
    void Promise.all([loadLibrary(), loadCategories()]).then(([entries, stored]) => {
      const pruned = pruneCategories(stored, new Set(entries.map((e) => e.infoHash)));
      setConfig(pruned);
      if (pruned !== stored) void saveCategories(pruned);
    });
  }, []);

  function persist(next: CategoryConfig) {
    setConfig(next);
    void saveCategories(next);
  }

  function confirmName(name: string) {
    if (naming === null) return;
    if (naming.mode === "rename") {
      persist(renameCategory(config, naming.category.id, name));
    } else {
      const created = createCategory(config, name);
      const category = created.categories[created.categories.length - 1];
      persist(
        naming.hashes.length > 0 ? assignHashes(created, naming.hashes, category.id) : created,
      );
      onCreated(naming.hashes);
    }
    setNaming(null);
  }

  // La catégorie disparaît, ses titres redeviennent non classés.
  function remove(category: LibraryCategory) {
    const before = config;
    persist(deleteCategory(config, category.id));
    toast.success(`Catégorie « ${category.name} » supprimée`, {
      action: { label: "Annuler", onClick: () => persist(before) },
    });
  }

  // Dépôt d'un titre (glisser-déposer) ou de la sélection sur une catégorie.
  function classify(hashes: string[], dropId: string) {
    if (hashes.length === 0) return;
    persist(assignHashes(config, hashes, dropId === UNCLASSIFIED ? null : dropId));
  }

  return {
    config,
    naming,
    startCreate: (hashes: string[]) => setNaming({ mode: "create", hashes }),
    startRename: (category: LibraryCategory) => setNaming({ mode: "rename", category }),
    cancelNaming: () => setNaming(null),
    confirmName,
    remove,
    move: (category: LibraryCategory, delta: number) =>
      persist(moveCategory(config, category.id, delta)),
    classify,
  };
}

export type LibraryCategories = ReturnType<typeof useLibraryCategories>;
