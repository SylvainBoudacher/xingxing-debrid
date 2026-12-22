interface DisplayMenuChoiceProps<T extends string> {
  options: { id: T; label: string; hint?: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Choix unique, en bloc d'un seul tenant : une seule option active à la fois. */
export function DisplayMenuChoice<T extends string>({
  options,
  value,
  onChange,
}: DisplayMenuChoiceProps<T>) {
  return (
    <div className="flex rounded-lg bg-black/5 p-0.5 dark:bg-white/10">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          title={o.hint}
          aria-pressed={value === o.id}
          className={`h-7 flex-auto rounded-md px-2 text-xs font-medium whitespace-nowrap transition-colors ${
            value === o.id
              ? "bg-indigo-600 text-white"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
