import type { HeroTarget } from "@/lib/libraryHero";
import { ChevronRight } from "lucide-react";

interface LibraryHeroToggleProps {
  kind: HeroTarget["kind"];
  count: number;
  onExpand: () => void;
}

/** Ligne qui remplace le grand visuel une fois replié. */
export function LibraryHeroToggle({ kind, count, onExpand }: LibraryHeroToggleProps) {
  return (
    <button
      type="button"
      onClick={onExpand}
      aria-expanded={false}
      title="Déplier"
      className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-200 dark:hover:text-white"
    >
      <ChevronRight className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
      {kind === "resume" ? "Reprendre" : "Ajouté récemment"}
      <span className="rounded-full bg-black/8 px-2 py-0.5 text-xs font-medium text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
        {count}
      </span>
    </button>
  );
}
