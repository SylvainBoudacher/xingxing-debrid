import type { LibraryCardControls } from "@/components/library/cardControls";
import { LibraryHeroTitle } from "@/components/library/LibraryHeroTitle";
import { toggleFile } from "@/lib/library";
import { replaceEntry } from "@/lib/libraryActions";
import { subjectProgress, type HeroTarget } from "@/lib/libraryHero";
import { cardKey, fileDisplayName, isItemWatched, subjectTitle } from "@/lib/libraryTitle";
import { setResume } from "@/lib/resumeWatch";
import { useHeroMedia } from "@/lib/useHeroMedia";
import { Info, Loader2, Play } from "lucide-react";
import { motion } from "motion/react";

const VLC_LAUNCH_DELAY_MS = 1500;

interface LibraryHeroInfoProps {
  target: HeroTarget;
  controls: LibraryCardControls;
  onOpen: (hash: string | null, groupId: number | null) => void;
  tmdbKey?: string;
}

/** Logo, épisode à voir et actions du titre mis en avant. */
export function LibraryHeroInfo({ target, controls, onOpen, tmdbKey }: LibraryHeroInfoProps) {
  const { kind, subject, next } = target;
  const { debrid, simple, autoWatchOnPlay } = controls;
  const { tmdb, episode } = useHeroMedia(target, tmdbKey);
  const { watched, total } = subjectProgress(subject);
  // Un ajout récent peut être une série déjà entamée.
  const started = kind === "resume" || watched > 0;
  const hash = subject.kind === "entry" ? subject.entry.infoHash : null;
  const groupId = subject.kind === "group" ? subject.group.tmdbId : null;
  const vlcKey = `hero-${cardKey(hash, groupId)}`;
  const busy = debrid.bulkVlc === vlcKey;
  const overview = (started && episode?.overview) || tmdb?.overview;

  function heading(): string {
    if (!started || !next) return started ? "Ajouté récemment" : "Ajouté récemment, pas encore vu";
    const name = episode?.name || fileDisplayName(next.file.name, simple);
    if (next.season === null || next.episode === null) return name;
    return `Saison ${next.season}, épisode ${next.episode} : ${name}`;
  }

  function play() {
    if (!next) return;
    debrid.openVlcMany([next.file.link], vlcKey);
    setResume(subject);
    // Laisse VLC s'ouvrir avant que l'affichage ne passe à l'épisode suivant.
    if (autoWatchOnPlay && !isItemWatched(next))
      setTimeout(() => replaceEntry(toggleFile(next.entry, next.file.name)), VLC_LAUNCH_DELAY_MS);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      data-title-key={cardKey(hash, groupId)}
      className="max-w-lg min-w-0 flex-1"
    >
      <LibraryHeroTitle title={subjectTitle(subject, simple)} tmdb={tmdb} tmdbKey={tmdbKey} />
      <p className="line-clamp-2 text-[17px] leading-snug font-semibold">{heading()}</p>
      {overview && <p className="mt-1.5 line-clamp-2 text-sm text-white/85">{overview}</p>}

      <div className="mt-4 flex items-center gap-2.5">
        {next && (
          <button
            type="button"
            onClick={play}
            disabled={busy}
            title="Lancer avec VLC"
            className="flex h-10 flex-none items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zinc-900 transition-[background-color,scale] hover:bg-indigo-100 active:scale-[0.97] disabled:opacity-70"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            {started ? "Reprendre" : "Regarder"}
          </button>
        )}
        <button
          type="button"
          onClick={() => onOpen(hash, groupId)}
          className="flex h-10 flex-none items-center gap-2 rounded-full bg-white/20 px-5 text-sm font-semibold transition-[background-color,scale] hover:bg-white/30 active:scale-[0.97]"
        >
          <Info className="h-4 w-4" />
          Voir la fiche
        </button>
        {total > 1 && (
          <div className="ml-1.5 w-32 min-w-0 text-xs text-white/90">
            <p className="truncate">
              {watched} épisode{watched > 1 ? "s" : ""} sur {total}
            </p>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/30">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
                style={{ width: `${(watched / total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
