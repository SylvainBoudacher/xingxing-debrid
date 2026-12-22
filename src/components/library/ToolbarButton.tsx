import { ToolbarTip } from "@/components/library/ToolbarTip";
import type { LucideIcon } from "lucide-react";

interface ToolbarButtonProps {
  icon: LucideIcon;
  label: string;
  hint: string;
  onClick: () => void;
  /** Bouton à bascule : enfoncé ou non. */
  pressed?: boolean;
}

/** Bouton rond de la barre d'outils, nommé au survol. */
export function ToolbarButton({ icon: Icon, label, hint, onClick, pressed }: ToolbarButtonProps) {
  return (
    <ToolbarTip label={label} hint={hint}>
      <button
        onClick={onClick}
        aria-label={label}
        aria-pressed={pressed}
        className={`flex h-9 w-9 flex-none items-center justify-center rounded-full transition-colors ${
          pressed
            ? "bg-indigo-600 text-white"
            : "bg-black/5 text-zinc-600 hover:bg-black/10 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
        }`}
      >
        <Icon className="h-4 w-4" />
      </button>
    </ToolbarTip>
  );
}
