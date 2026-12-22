import type { ParsedRelease } from "@/lib/parseRelease";

interface ResultBadgesProps {
  parsed: ParsedRelease;
  showTeam: boolean;
}

export function ResultBadges({ parsed, showTeam }: ResultBadgesProps) {
  const team = showTeam ? parsed.team : null;
  if (!parsed.quality && !parsed.codec && !parsed.language && !team) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-1">
      {parsed.quality && (
        <span className="rounded-md bg-indigo-500/12 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
          {parsed.quality}
        </span>
      )}
      {parsed.codec && (
        <span className="rounded-md bg-black/6 dark:bg-white/6 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {parsed.codec}
        </span>
      )}
      {parsed.language && (
        <span className="rounded-md bg-blue-500/12 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
          {parsed.language}
        </span>
      )}
      {team && (
        <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 dark:text-emerald-300">
          {team}
        </span>
      )}
    </div>
  );
}
