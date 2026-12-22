import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SORT_LABELS, type SortDir, type SortKey } from "@/lib/searchSort";
import { ArrowDown, ArrowUp, SlidersHorizontal } from "lucide-react";

export interface ResultSortProps {
  sortBy: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  onSortDir: (dir: SortDir) => void;
}

export function ResultSortMenu({ sortBy, sortDir, onSort, onSortDir }: ResultSortProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="ml-auto flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/90 dark:bg-zinc-800/80 ring-1 ring-black/10 dark:ring-white/10 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white transition-colors">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {SORT_LABELS[sortBy]}
          {sortBy !== "pertinence" &&
            (sortDir === "desc" ? (
              <ArrowDown className="h-3 w-3" />
            ) : (
              <ArrowUp className="h-3 w-3" />
            ))}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Trier par</DropdownMenuLabel>
        {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
          <DropdownMenuCheckboxItem
            key={key}
            checked={sortBy === key}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={() => onSort(key)}
          >
            {SORT_LABELS[key]}
          </DropdownMenuCheckboxItem>
        ))}
        {sortBy !== "pertinence" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">Ordre</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={sortDir === "desc"}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={() => onSortDir("desc")}
            >
              <ArrowDown className="mr-2 h-3.5 w-3.5" />
              Décroissant
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={sortDir === "asc"}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={() => onSortDir("asc")}
            >
              <ArrowUp className="mr-2 h-3.5 w-3.5" />
              Croissant
            </DropdownMenuCheckboxItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
