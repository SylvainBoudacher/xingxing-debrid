import { LibraryListNameModal } from "@/components/LibraryListNameModal";
import type { CategoryNaming, LibraryCategories } from "@/lib/useLibraryCategories";
import { AnimatePresence } from "motion/react";

function namingTitle(naming: CategoryNaming): string {
  if (naming.mode === "rename") return "Renommer la catégorie";
  return naming.hashes.length > 0 ? "Nouvelle catégorie avec la sélection" : "Nouvelle catégorie";
}

/** Modale de nom d'une catégorie, à la création ou au renommage. */
export function LibraryCategoryNaming({ categories }: { categories: LibraryCategories }) {
  const { naming } = categories;
  return (
    <AnimatePresence>
      {naming && (
        <LibraryListNameModal
          title={namingTitle(naming)}
          initialName={naming.mode === "rename" ? naming.category.name : ""}
          confirmLabel={naming.mode === "rename" ? "Renommer" : "Créer"}
          onConfirm={categories.confirmName}
          onClose={categories.cancelNaming}
        />
      )}
    </AnimatePresence>
  );
}
