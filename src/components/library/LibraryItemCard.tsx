import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryEntryCard } from "@/components/LibraryEntryCard";
import { SeriesGroupCard } from "@/components/SeriesGroupCard";
import type { DisplayItem } from "@/lib/library";
import { removeSingleTitle, removeTitle, replaceEntry } from "@/lib/libraryActions";

interface LibraryItemCardProps {
  item: DisplayItem;
  controls: LibraryCardControls;
}

/** Carte de la vue liste : titre seul ou série regroupée. */
export function LibraryItemCard({ item, controls }: LibraryItemCardProps) {
  const { debrid, magnets, autoWatchOnPlay } = controls;
  if (item.type === "group") {
    return (
      <SeriesGroupCard
        group={item.group}
        onChange={replaceEntry}
        onRemove={removeTitle}
        onOpen={controls.openGroup}
        debrid={debrid}
        autoWatchOnPlay={autoWatchOnPlay}
      />
    );
  }
  return (
    <LibraryEntryCard
      entry={item.entry}
      onChange={replaceEntry}
      onRemove={removeSingleTitle}
      onOpen={controls.openEntry}
      debrid={debrid}
      simple={controls.simple}
      autoWatchOnPlay={autoWatchOnPlay}
      magnet={magnets.magnetFor(item.entry)}
      onCancelDebrid={magnets.cancelDebrid}
      cancellingDebrid={magnets.cancellingHash === item.entry.infoHash}
    />
  );
}
