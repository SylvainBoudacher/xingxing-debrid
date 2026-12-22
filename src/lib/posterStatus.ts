/** Avancement d'une série, écrit sous sa jaquette. Null sans fichier connu. */
export function seriesStatus(watched: number, total: number, seasons: number): string | null {
  if (total === 0) return null;
  if (watched === total) return "Série vue en entier";
  if (watched > 0) return `${watched} ${watched > 1 ? "épisodes vus" : "épisode vu"} sur ${total}`;
  return seasons > 1 ? `${seasons} saisons, à commencer` : `${total} ép., à commencer`;
}
