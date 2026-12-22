import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface DisplayMenuSectionProps {
  icon: LucideIcon;
  label: string;
  action?: ReactNode;
  children: ReactNode;
}

/** Zone du menu Affichage : un titre et les réglages qui s'y rapportent. */
export function DisplayMenuSection({
  icon: Icon,
  label,
  action,
  children,
}: DisplayMenuSectionProps) {
  return (
    <section aria-label={label} className="p-3.5">
      <div className="mb-2.5 flex h-4 items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <h3 className="flex-1 text-[13px] font-semibold">{label}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}
