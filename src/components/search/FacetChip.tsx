interface FacetChipProps {
  label: string;
  count: number;
  active: boolean;
  onToggle: () => void;
}

/** Bulle de filtre qualité ou codec, avec le nombre de résultats concernés. */
export function FacetChip({ label, count, active, onToggle }: FacetChipProps) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ring-1 transition-colors ${
        active
          ? "bg-indigo-600 text-white ring-indigo-500"
          : "bg-white/90 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 ring-black/10 dark:ring-white/10 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white"
      }`}
    >
      {label}
      <span className={active ? "text-indigo-200" : "text-zinc-400 dark:text-zinc-600"}>
        {count}
      </span>
    </button>
  );
}
