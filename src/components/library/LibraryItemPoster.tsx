import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryPosterCard } from "@/components/LibraryPosterCard";
import { SeriesGroupPosterCard } from "@/components/SeriesGroupPosterCard";
import { canEnrichTmdb, type DisplayItem } from "@/lib/library";
import { removeTitle, toggleEntryWatched } from "@/lib/libraryActions";
import { itemHashes } from "@/lib/libraryCategories";
import type { LibrarySelection } from "@/lib/useLibrarySelection";

interface LibraryItemPosterProps {
  item: DisplayItem;
  controls: LibraryCardControls;
  selection: LibrarySelection;
}

/** Jaquette de la vue grille : titre seul ou série regroupée. */
export function LibraryItemPoster({ item, controls, selection }: LibraryItemPosterProps) {
  const { magnets, onEnrich } = controls;
  const hashes = itemHashes(item);
  const common = {
    selectMode: selection.active,
    selected: hashes.every((h) => selection.selected.has(h)),
    onRemove: () => removeTitle(hashes),
  };

  if (item.type === "group") {
    const { group } = item;
    return (
      <SeriesGroupPosterCard
        {...common}
        layoutId={`poster-series-${group.tmdbId}`}
        group={group}
        expanded={controls.expandedGroupId === group.tmdbId}
        onToggle={() =>
          selection.active ? selection.toggle(hashes) : controls.openGroup(group.tmdbId)
        }
      />
    );
  }

  const { entry } = item;
  return (
    <LibraryPosterCard
      {...common}
      layoutId={`poster-${entry.infoHash}`}
      entry={entry}
      simple={controls.simple}
      expanded={controls.expandedHash === entry.infoHash}
      onToggle={() =>
        selection.active ? selection.toggle(hashes) : controls.openEntry(entry.infoHash)
      }
      onEnrichTmdb={onEnrich && canEnrichTmdb(entry) ? () => onEnrich(entry) : undefined}
      onToggleWatched={() => toggleEntryWatched(entry)}
      magnet={magnets.magnetFor(entry)}
      onCancelDebrid={magnets.cancelDebrid}
      cancellingDebrid={magnets.cancellingHash === entry.infoHash}
    />
  );
}
