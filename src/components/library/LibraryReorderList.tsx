import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryItemPoster } from "@/components/library/LibraryItemPoster";
import { LibraryReorderableCard } from "@/components/LibraryReorderableCard";
import { LibraryReorderablePoster } from "@/components/LibraryReorderablePoster";
import type { LibraryEntry } from "@/lib/library";
import { removeSingleTitle, reorderEntries, replaceEntry } from "@/lib/libraryActions";
import { POSTER_GRID } from "@/lib/libraryPosterSize";
import type { LibraryPrefs } from "@/lib/libraryPrefs";
import type { LibrarySelection } from "@/lib/useLibrarySelection";
import { Reorder } from "motion/react";

interface LibraryReorderListProps {
  entries: LibraryEntry[];
  prefs: LibraryPrefs;
  selection: LibrarySelection;
  controls: LibraryCardControls;
}

/** Bibliothèque complète en tri manuel : chaque titre se déplace par sa poignée. */
export function LibraryReorderList({
  entries,
  prefs,
  selection,
  controls,
}: LibraryReorderListProps) {
  if (prefs.layout === "grid") {
    return (
      <Reorder.Group
        as="div"
        axis="xy"
        values={entries}
        onReorder={reorderEntries}
        className={`grid gap-5 ${POSTER_GRID[prefs.posterSize]}`}
      >
        {entries.map((e) => (
          <LibraryReorderablePoster key={e.infoHash} entry={e}>
            <LibraryItemPoster
              item={{ type: "single", entry: e }}
              controls={controls}
              selection={selection}
            />
          </LibraryReorderablePoster>
        ))}
      </Reorder.Group>
    );
  }

  const { magnets } = controls;
  return (
    <Reorder.Group axis="y" values={entries} onReorder={reorderEntries} className="space-y-2">
      {entries.map((e) => (
        <LibraryReorderableCard
          key={e.infoHash}
          entry={e}
          onChange={replaceEntry}
          onRemove={removeSingleTitle}
          onOpen={controls.openEntry}
          debrid={controls.debrid}
          simple={controls.simple}
          autoWatchOnPlay={controls.autoWatchOnPlay}
          magnet={magnets.magnetFor(e)}
          onCancelDebrid={magnets.cancelDebrid}
          cancellingDebrid={magnets.cancellingHash === e.infoHash}
        />
      ))}
    </Reorder.Group>
  );
}
