import { LibraryCategoryMenu } from "@/components/LibraryCategoryMenu";
import type { LibraryBlock } from "@/lib/librarySections";
import type { LibraryCategories } from "@/lib/useLibraryCategories";

interface LibraryCategoryBlockMenuProps {
  block: LibraryBlock;
  categories: LibraryCategories;
}

/** Menu d'un bloc catégorie (les non classés n'en ont pas : rien à renommer). */
export function LibraryCategoryBlockMenu({ block, categories }: LibraryCategoryBlockMenuProps) {
  const list = categories.config.categories;
  const index = list.findIndex((c) => c.id === block.dropId);
  if (index === -1) return null;
  const category = list[index];
  return (
    <LibraryCategoryMenu
      onRename={() => categories.startRename(category)}
      onDelete={() => categories.remove(category)}
      onMoveUp={() => categories.move(category, -1)}
      onMoveDown={() => categories.move(category, 1)}
      canMoveUp={index > 0}
      canMoveDown={index < list.length - 1}
    />
  );
}
