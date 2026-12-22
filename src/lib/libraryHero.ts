import { isWholeWatched, totalCount, watchedCount, type LibraryEntry } from "@/lib/library";
import {
  nextTitleItem,
  resolveTitleSubject,
  subjectEntries,
  titleSections,
  type TitleItem,
  type TitleSubject,
} from "@/lib/libraryTitle";
import { resumeTargets, type ResumeRef } from "@/lib/resumeWatch";
import type { ConfigMap } from "@/lib/seriesFolders";

// Titre mis en avant en haut de la bibliothèque : une série à reprendre, ou le
// dernier ajout non vu quand il n'y a rien à reprendre.
export interface HeroTarget {
  kind: "resume" | "recent";
  subject: TitleSubject;
  // Null tant que le débridage n'a pas livré de fichier : rien à lancer.
  next: TitleItem | null;
}

// Sans métadonnées TMDB il n'y a pas d'image à montrer en grand.
function latestUnseen(entries: LibraryEntry[]): LibraryEntry | null {
  return entries.reduce<LibraryEntry | null>((latest, e) => {
    if (!e.tmdb || isWholeWatched(e)) return latest;
    return !latest || e.addedAt > latest.addedAt ? e : latest;
  }, null);
}

export function heroTargets(
  entries: LibraryEntry[],
  refs: ResumeRef[],
  folders: ConfigMap,
): HeroTarget[] {
  const resumed = resumeTargets(entries, refs, folders);
  if (resumed.length > 0) return resumed.map((t) => ({ kind: "resume", ...t }));

  const latest = latestUnseen(entries);
  const subject = latest && resolveTitleSubject(entries, latest.infoHash, null);
  if (!subject) return [];
  const config = subject.kind === "group" ? folders[String(subject.group.tmdbId)] : undefined;
  return [{ kind: "recent", subject, next: nextTitleItem(titleSections(subject, config ?? null)) }];
}

export function subjectProgress(subject: TitleSubject): { watched: number; total: number } {
  const entries = subjectEntries(subject);
  return {
    watched: entries.reduce((n, e) => n + watchedCount(e), 0),
    total: entries.reduce((n, e) => n + totalCount(e), 0),
  };
}
