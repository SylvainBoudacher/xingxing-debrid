import { DisplayMenu } from "@/components/library/DisplayMenu";
import { DisplayMenuChoice } from "@/components/library/DisplayMenuChoice";
import { DisplayMenuSection } from "@/components/library/DisplayMenuSection";
import { DisplayMenuSort } from "@/components/library/DisplayMenuSort";
import type { MangaGrouping, MangaSort } from "@/lib/mangaPrefs";
import { Layers } from "lucide-react";

const SORTS: { id: MangaSort; label: string }[] = [
  { id: "recent", label: "Plus récents" },
  { id: "title", label: "Titre (A-Z)" },
  { id: "size", label: "Taille" },
];

const GROUP_MODES: { id: MangaGrouping; label: string; hint: string }[] = [
  { id: "none", label: "Aucun", hint: "Aucun regroupement" },
  { id: "category", label: "Personnalisé", hint: "Vos catégories" },
];

interface MangaDisplayMenuProps {
  sort: MangaSort;
  onSortChange: (sort: MangaSort) => void;
  grouping: MangaGrouping;
  onGroupingChange: (grouping: MangaGrouping) => void;
}

/** Tri et regroupement de l'onglet Mangas. */
export function MangaDisplayMenu({
  sort,
  onSortChange,
  grouping,
  onGroupingChange,
}: MangaDisplayMenuProps) {
  return (
    <DisplayMenu hint="Tri et regroupement" className="w-[26rem]">
      <div className="grid grid-cols-2 divide-x">
        <DisplayMenuSort options={SORTS} value={sort} onChange={onSortChange} />
        <DisplayMenuSection icon={Layers} label="Regrouper par">
          <DisplayMenuChoice options={GROUP_MODES} value={grouping} onChange={onGroupingChange} />
        </DisplayMenuSection>
      </div>
    </DisplayMenu>
  );
}
