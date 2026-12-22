import { mangaHeroTargets } from "@/lib/mangaHero";
import type { MangaEntry } from "@/lib/mangaLibrary";
import { coverUrl } from "@/lib/services/mangadex";
import { useMemo, useState } from "react";

function ambienceUrl(entry: MangaEntry | undefined): string | null {
  return entry?.meta.coverFileName ? coverUrl(entry.mangaId, entry.meta.coverFileName, 256) : null;
}

/** Mangas mis en avant en haut de l'onglet, et celui affiché en grand. */
export function useMangaHero(entries: MangaEntry[]) {
  const targets = useMemo(() => mangaHeroTargets(entries), [entries]);
  const [selected, select] = useState<string | null>(null);
  // Un manga terminé quitte la liste : le premier prend sa place.
  const active = targets.find((t) => t.entry.mangaId === selected) ?? targets[0] ?? null;

  return {
    targets,
    active,
    select,
    poster: ambienceUrl(active?.entry),
    posterOf: (mangaId: string) => ambienceUrl(entries.find((e) => e.mangaId === mangaId)),
  };
}
