import { ToolbarTip } from "@/components/library/ToolbarTip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SlidersHorizontal } from "lucide-react";
import { useCallback, useRef, type ReactNode } from "react";

// Écart avec le bouton et avec le bas de la fenêtre.
const MENU_MARGIN = 20;

interface DisplayMenuProps {
  /** Ce que règle le menu, dit au survol du bouton. */
  hint: string;
  /** Filtres actifs : le bouton est mis en avant et en affiche le nombre. */
  activeCount?: number;
  /** Largeur du menu. */
  className: string;
  children: ReactNode;
}

/** Bouton et cadre du menu Affichage, communs aux deux onglets. */
export function DisplayMenu({ hint, activeCount = 0, className, children }: DisplayMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);

  // La barre d'outils peut être en bas de l'écran, sous le grand visuel : la
  // page défile de ce qui manque pour que le menu s'ouvre en entier dessous.
  // Revu quand la page change de hauteur : effacer un filtre ramène le visuel,
  // qui repousse la barre.
  const revealBelow = useCallback((menu: HTMLDivElement | null) => {
    if (!menu) return;
    const observer = new ResizeObserver(() => {
      if (!triggerRef.current) return;
      const { bottom } = triggerRef.current.getBoundingClientRect();
      const missing = bottom + menu.scrollHeight + MENU_MARGIN - window.innerHeight;
      if (missing > 0) window.scrollBy({ top: missing, behavior: "smooth" });
    });
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  return (
    <DropdownMenu>
      <ToolbarTip label="Affichage" hint={hint}>
        <DropdownMenuTrigger asChild>
          <button
            ref={triggerRef}
            aria-label={`Affichage : ${hint.toLowerCase()}`}
            className={`flex h-9 min-w-9 flex-none items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors ${
              activeCount > 0
                ? "bg-indigo-600 text-white"
                : "bg-black/5 text-zinc-600 hover:bg-black/10 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeCount > 0 && (
              <span className="rounded-full bg-white/25 px-1.5 text-[10px] leading-4">
                {activeCount}
              </span>
            )}
          </button>
        </DropdownMenuTrigger>
      </ToolbarTip>

      <DropdownMenuContent
        ref={revealBelow}
        align="end"
        // Toujours vers le bas, même le temps que la page défile.
        avoidCollisions={false}
        className={`divide-y p-0 ${className}`}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
