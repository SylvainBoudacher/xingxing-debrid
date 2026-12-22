import { DisplayMenuSection } from "@/components/library/DisplayMenuSection";
import { ArrowDownUp, Check } from "lucide-react";

interface DisplayMenuSortProps<T extends string> {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Zone « Trier par » du menu Affichage. */
export function DisplayMenuSort<T extends string>({
  options,
  value,
  onChange,
}: DisplayMenuSortProps<T>) {
  return (
    <DisplayMenuSection icon={ArrowDownUp} label="Trier par">
      <div className="-mx-2 space-y-0.5">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            aria-pressed={value === o.id}
            className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
              value === o.id
                ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                : "text-zinc-600 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10"
            }`}
          >
            {o.label}
            {value === o.id && <Check className="h-3.5 w-3.5" />}
          </button>
        ))}
      </div>
    </DisplayMenuSection>
  );
}
