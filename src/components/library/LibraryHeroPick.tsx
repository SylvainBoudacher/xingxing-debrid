import type { HeroTarget } from "@/lib/libraryHero";
import { episodeLabel } from "@/lib/library";
import { subjectTitle } from "@/lib/libraryTitle";
import { useHeroMedia } from "@/lib/useHeroMedia";

interface LibraryHeroPickProps {
  target: HeroTarget;
  selected: boolean;
  simple: boolean;
  onSelect: () => void;
  tmdbKey?: string;
}

/** Vignette d'une série en cours : la choisir l'affiche en grand. */
export function LibraryHeroPick({
  target,
  selected,
  simple,
  onSelect,
  tmdbKey,
}: LibraryHeroPickProps) {
  const { stillPath, tmdb } = useHeroMedia(target, tmdbKey);
  const path = stillPath ?? tmdb?.posterPath;
  const label = target.next && episodeLabel(target.next.file.name);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex min-w-0 items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors ${
        selected ? "bg-white/20" : "hover:bg-white/10"
      }`}
    >
      <span className="h-[45px] w-20 flex-none overflow-hidden rounded-lg bg-white/10">
        {path && (
          <img
            src={`https://image.tmdb.org/t/p/w300${path}`}
            alt=""
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </span>
      <span className="min-w-0 text-xs">
        <span className="block truncate font-semibold">{subjectTitle(target.subject, simple)}</span>
        {label && <span className="text-white/80">{label}</span>}
      </span>
    </button>
  );
}
