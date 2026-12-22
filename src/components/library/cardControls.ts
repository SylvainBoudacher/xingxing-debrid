import type { DebridControls } from "@/components/libraryParts";
import type { LibraryEntry } from "@/lib/library";
import type { LibraryDebrid } from "@/lib/useLibraryDebrid";

/** Ce que les cartes, en liste comme en grille, ont en commun. */
export interface LibraryCardControls {
  debrid: DebridControls;
  magnets: LibraryDebrid;
  simple: boolean;
  autoWatchOnPlay: boolean;
  /** Fiche ouverte : sa jaquette est marquée dans la grille. */
  expandedHash: string | null;
  expandedGroupId: number | null;
  openEntry: (infoHash: string) => void;
  openGroup: (tmdbId: number) => void;
  /** Absent sans clé TMDB. */
  onEnrich?: (entry: LibraryEntry) => void;
}
