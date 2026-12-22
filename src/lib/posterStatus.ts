/** Avancement d'une série, écrit sous sa jaquette. Null sans fichier connu. */
export function seriesStatus(watched: number, total: number, seasons: number): string | null {
  if (total === 0) return null;
  if (watched === total) return "Série vue en entier";
  if (watched > 0) return `${watched} ${watched > 1 ? "épisodes vus" : "épisode vu"} sur ${total}`;
  return seasons > 1 ? `${seasons} saisons, à commencer` : `${total} ép., à commencer`;
}

/** Avancement d'un manga, écrit sous sa couverture. Null sans tome. */
export function mangaStatus(read: number, total: number): string | null {
  if (total === 0) return null;
  if (read === total) return "Lu en entier";
  if (read > 0) return `${read} ${read > 1 ? "tomes lus" : "tome lu"} sur ${total}`;
  return `${total} ${total > 1 ? "tomes" : "tome"}, à commencer`;
}
