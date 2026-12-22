interface HeroPickProps {
  src: string | null;
  /** Format de la vignette : image d'épisode ou couverture de tome. */
  shape: "still" | "cover";
  title: string;
  detail: string | null;
  selected: boolean;
  onSelect: () => void;
}

const SHAPES = { still: "h-[45px] w-20", cover: "h-[60px] w-10" };

/** Vignette d'un titre en cours : la choisir l'affiche en grand. */
export function HeroPick({ src, shape, title, detail, selected, onSelect }: HeroPickProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex min-w-0 items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors ${
        selected ? "bg-white/20" : "hover:bg-white/10"
      }`}
    >
      <span className={`flex-none overflow-hidden rounded-lg bg-white/10 ${SHAPES[shape]}`}>
        {src && <img src={src} alt="" decoding="async" className="h-full w-full object-cover" />}
      </span>
      <span className="min-w-0 text-xs">
        <span className="block truncate font-semibold">{title}</span>
        {detail && <span className="block truncate text-white/80">{detail}</span>}
      </span>
    </button>
  );
}
