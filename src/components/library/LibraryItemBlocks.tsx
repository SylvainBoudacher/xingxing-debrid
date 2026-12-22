import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryCategoryBlockMenu } from "@/components/library/LibraryCategoryBlockMenu";
import { LibraryItemCard } from "@/components/library/LibraryItemCard";
import { LibraryItemPoster } from "@/components/library/LibraryItemPoster";
import { LibraryBlocks } from "@/components/LibraryBlocks";
import { LibraryDraggableCard } from "@/components/LibraryDraggableCard";
import type { DisplayItem } from "@/lib/library";
import { categoryOf, itemHashes, UNCLASSIFIED } from "@/lib/libraryCategories";
import { POSTER_GRID } from "@/lib/libraryPosterSize";
import type { LibraryBlock } from "@/lib/librarySections";
import { cardKey } from "@/lib/libraryTitle";
import type { LibraryCategories } from "@/lib/useLibraryCategories";
import type { LibraryDisplay } from "@/lib/useLibraryDisplay";
import type { LibrarySelection } from "@/lib/useLibrarySelection";
import { useState } from "react";

interface LibraryItemBlocksProps {
  blocks: LibraryBlock[];
  display: LibraryDisplay;
  categories: LibraryCategories;
  selection: LibrarySelection;
  controls: LibraryCardControls;
}

function itemKey(item: DisplayItem): string {
  return item.type === "group"
    ? cardKey(null, item.group.tmdbId)
    : cardKey(item.entry.infoHash, null);
}

/** Titres rangés par blocs, en grille ou en liste, à glisser entre catégories. */
export function LibraryItemBlocks({
  blocks,
  display,
  categories,
  selection,
  controls,
}: LibraryItemBlocksProps) {
  // Bloc catégorie survolé pendant le glisser d'une carte.
  const [hoveredDrop, setHoveredDrop] = useState<string | null>(null);
  const { layout, posterSize, grouping } = display.prefs;

  function drop(item: DisplayItem, dropId: string) {
    const target = dropId === UNCLASSIFIED ? null : dropId;
    if (categoryOf(categories.config, item) !== target)
      categories.classify(itemHashes(item), dropId);
  }

  function renderItem(item: DisplayItem) {
    const key = itemKey(item);
    const card =
      layout === "grid" ? (
        <LibraryItemPoster key={key} item={item} controls={controls} selection={selection} />
      ) : (
        <LibraryItemCard key={key} item={item} controls={controls} />
      );
    if (grouping !== "category") return card;
    return (
      <LibraryDraggableCard
        key={key}
        onHover={setHoveredDrop}
        onDrop={(dropId) => drop(item, dropId)}
      >
        {card}
      </LibraryDraggableCard>
    );
  }

  return (
    <LibraryBlocks
      blocks={blocks}
      blockMenu={(block) => <LibraryCategoryBlockMenu block={block} categories={categories} />}
      activeDropId={hoveredDrop}
      collapsedKeys={display.collapsedBlocks}
      onToggleCollapsed={display.toggleBlock}
    >
      {(items) => (
        <div className={layout === "grid" ? `grid gap-3 ${POSTER_GRID[posterSize]}` : "space-y-2"}>
          {items.map(renderItem)}
        </div>
      )}
    </LibraryBlocks>
  );
}
