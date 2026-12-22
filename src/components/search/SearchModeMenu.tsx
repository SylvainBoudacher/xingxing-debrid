import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SEARCH_MODES, type SearchMode } from "@/lib/searchModes";
import { ChevronDown } from "lucide-react";

interface SearchModeMenuProps {
  mode: SearchMode;
  onSelect: (mode: SearchMode) => void;
}

export function SearchModeMenu({ mode, onSelect }: SearchModeMenuProps) {
  const currentMode = SEARCH_MODES.find((m) => m.id === mode) ?? SEARCH_MODES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Choisir le mode de recherche"
          className="group relative shrink-0 flex items-center gap-1 h-9 pl-2 pr-1.5 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
        >
          {currentMode.icon ? (
            <currentMode.icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <img
              src={currentMode.logo}
              alt=""
              className="h-5 w-5 rounded-full object-cover bg-white"
            />
          )}
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Rechercher via
        </DropdownMenuLabel>
        {SEARCH_MODES.map((m) => (
          <DropdownMenuItem
            key={m.id}
            onSelect={(e) => e.preventDefault()}
            onClick={() => onSelect(m.id)}
            className={
              "cursor-pointer not-first:mt-1" +
              (mode === m.id
                ? " bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                : "")
            }
          >
            <span className="flex items-center gap-3">
              {m.icon ? (
                <m.icon className="h-4 w-4 shrink-0" />
              ) : (
                <img
                  src={m.logo}
                  alt=""
                  className="h-4 w-4 shrink-0 rounded-full object-cover bg-white"
                />
              )}
              <span className="flex flex-col">
                <span className="text-sm leading-tight">{m.label}</span>
                <span className="text-[11px] leading-tight opacity-70">{m.tip}</span>
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
