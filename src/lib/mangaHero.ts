import { nextVolume, type MangaEntry, type MangaVolume } from "@/lib/mangaLibrary";
import { isFullyRead } from "@/lib/mangaSections";
import { MAX_RESUMED } from "@/lib/resumeWatch";

// Manga mis en avant en haut de l'onglet : une lecture en cours, ou le dernier
// ajout non lu quand rien n'est commencé.
export interface MangaHeroTarget {
  kind: "resume" | "recent";
  entry: MangaEntry;
  // Null tant que le débridage n'a pas livré de tome : rien à lire.
  next: MangaVolume | null;
}

export function isStarted(entry: MangaEntry): boolean {
  return entry.volumes.some((v) => v.read || v.lastPage !== undefined);
}

export function mangaHeroTargets(entries: MangaEntry[]): MangaHeroTarget[] {
  const unread = entries.filter((e) => !isFullyRead(e));
  const reading = unread
    .filter(isStarted)
    .sort((a, b) => (b.updatedAt ?? b.addedAt) - (a.updatedAt ?? a.addedAt))
    .slice(0, MAX_RESUMED);
  if (reading.length > 0)
    return reading.map((entry) => ({ kind: "resume", entry, next: nextVolume(entry) }));

  // Sans couverture, il n'y a pas d'image à montrer en grand.
  const [latest] = unread.filter((e) => e.meta.coverFileName).sort((a, b) => b.addedAt - a.addedAt);
  return latest ? [{ kind: "recent", entry: latest, next: nextVolume(latest) }] : [];
}
