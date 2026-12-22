import { TmdbMatchModal } from "@/components/TmdbMatchModal";
import type { LibraryEntry, TmdbMeta } from "@/lib/library";
import { setEntriesTmdb } from "@/lib/libraryActions";
import { AnimatePresence } from "motion/react";

/** Titre dont on choisit la fiche TMDB : une entrée, ou une série regroupée. */
export type TmdbMatchTarget =
  { kind: "entry"; infoHash: string } | { kind: "group"; tmdbId: number };

interface LibraryTmdbMatchProps {
  target: TmdbMatchTarget | null;
  entries: LibraryEntry[];
  tmdbKey?: string;
  onClose: () => void;
  onGroupMatched: (meta: TmdbMeta) => void;
}

function matches(target: TmdbMatchTarget, entry: LibraryEntry): boolean {
  return target.kind === "entry"
    ? entry.infoHash === target.infoHash
    : entry.tmdb?.mediaType === "tv" && entry.tmdb.id === target.tmdbId;
}

/** Choix de la fiche TMDB, appliqué à toutes les entrées du titre. */
export function LibraryTmdbMatch({
  target,
  entries,
  tmdbKey,
  onClose,
  onGroupMatched,
}: LibraryTmdbMatchProps) {
  const matched = target ? entries.filter((e) => matches(target, e)) : [];
  return (
    <AnimatePresence>
      {target && matched.length > 0 && tmdbKey && (
        <TmdbMatchModal
          entry={matched[0]}
          tmdbKey={tmdbKey}
          onPick={(meta) => {
            setEntriesTmdb(new Set(matched.map((e) => e.infoHash)), meta);
            onClose();
            if (target.kind === "group") onGroupMatched(meta);
          }}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
