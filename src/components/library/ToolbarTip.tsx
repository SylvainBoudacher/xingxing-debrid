import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ReactNode } from "react";

interface ToolbarTipProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

/** Nom de l'action au survol d'un bouton sans texte. */
export function ToolbarTip({ label, hint, children }: ToolbarTipProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        asChild
        // Au survol seulement : un menu qui se ferme rend le focus à son bouton
        // et ferait réapparaître l'infobulle.
        onFocus={(e) => e.preventDefault()}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8} className="px-2.5 py-1.5 text-xs">
        <p className="font-medium">{label}</p>
        {hint && <p className="text-muted-foreground">{hint}</p>}
      </TooltipContent>
    </Tooltip>
  );
}
