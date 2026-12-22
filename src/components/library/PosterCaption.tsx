interface PosterCaptionProps {
  title: string;
  detail: string | null;
  /** Avancement entre 0 et 1 : la barre n'apparaît qu'en cours de visionnage. */
  ratio: number;
}

/** Titre et avancement, sous la jaquette. */
export function PosterCaption({ title, detail, ratio }: PosterCaptionProps) {
  return (
    <div className="mt-2.5 min-w-0">
      <p className="truncate text-[13px] font-semibold text-zinc-900 dark:text-white">{title}</p>
      {detail && <p className="truncate text-xs text-zinc-600 dark:text-zinc-300">{detail}</p>}
      {ratio > 0 && ratio < 1 && (
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/15 dark:bg-white/20">
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width]"
            style={{ width: `${Math.round(ratio * 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}
