import { Info, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

interface HeroActionsProps {
  /** Absent quand il n'y a encore rien à lancer. */
  play: {
    label: string;
    hint: string;
    icon: ReactNode;
    busy: boolean;
    onClick: () => void;
  } | null;
  onOpen: () => void;
  progress: { done: number; total: number; label: string };
}

/** Boutons et avancement du titre mis en avant. */
export function HeroActions({ play, onOpen, progress }: HeroActionsProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2.5">
      {play && (
        <button
          type="button"
          onClick={play.onClick}
          disabled={play.busy}
          title={play.hint}
          className="flex h-10 flex-none items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zinc-900 transition-[background-color,scale] hover:bg-indigo-100 active:scale-[0.97] disabled:opacity-70"
        >
          {play.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : play.icon}
          {play.label}
        </button>
      )}
      <button
        type="button"
        onClick={onOpen}
        className="flex h-10 flex-none items-center gap-2 rounded-full bg-white/20 px-5 text-sm font-semibold transition-[background-color,scale] hover:bg-white/30 active:scale-[0.97]"
      >
        <Info className="h-4 w-4" />
        Voir la fiche
      </button>
      {progress.total > 1 && (
        <div className="ml-1.5 w-32 min-w-0 text-xs text-white/90">
          <p className="truncate">{progress.label}</p>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/30">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
              style={{ width: `${(progress.done / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
