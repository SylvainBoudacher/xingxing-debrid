import { isVideoFile, type DebridFile } from "@/lib/debrid";
import { LazyStore } from "@tauri-apps/plugin-store";

export type LibraryProvider = "c411" | "nyaa" | "discover";

// Métadonnées TMDB conservées pour les entrées issues de la page Découverte :
// servent à afficher l'affiche et quelques infos dans la vue grille.
export interface TmdbMeta {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  year: string;
  voteAverage: number;
  overview: string;
  // Absent des entrées enregistrées avant l'ajout des genres : les modales
  // retombent alors sur la fiche TMDB.
  genreIds?: number[];
}

export interface LibraryEntry {
  infoHash: string;
  title: string;
  provider: LibraryProvider;
  category: number;
  size: number;
  addedAt: number;
  magnetId?: number;
  files: DebridFile[];
  enriched: boolean;
  // Clé = nom de fichier. WHOLE sert au cas non enrichi (un seul interrupteur).
  watched: Record<string, boolean>;
  // Présent uniquement pour les entrées provenant de Découverte.
  tmdb?: TmdbMeta;
  // Nom brut de la release, conservé pour retrouver les tags (qualité, langues,
  // portée) que title perd quand AllDebrid renvoie un nom nettoyé. Absent des
  // entrées écrites avant son introduction : on retombe alors sur title.
  releaseName?: string;
  // Horodatage de la dernière modification, posé automatiquement à
  // l'enregistrement. Absent des entrées écrites avant son introduction : la
  // fusion retombe alors sur addedAt.
  updatedAt?: number;
}

const STORE_KEY = "library";
const WHOLE = "__whole__";

const store = new LazyStore("settings.json", { defaults: {}, autoSave: false });

// Source de vérité de la bibliothèque, lue une seule fois sur disque (pendant
// le splash). Le disque peut être en retard sur elle, jamais l'inverse : toute
// écriture part d'ici, via updateLibrary ou saveLibrary.
let cache: LibraryEntry[] | null = null;
const listeners = new Set<() => void>();

function setCache(entries: LibraryEntry[]): void {
  cache = entries;
  listeners.forEach((l) => l());
}

export function subscribeLibrary(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// Dernier état réellement écrit sur disque. Sert de référence à stampUpdated :
// le cache, lui, avance à chaque updateLibrary et ne peut pas servir de
// point de comparaison.
let persisted: LibraryEntry[] = [];

export async function loadLibrary(): Promise<LibraryEntry[]> {
  if (cache !== null) return cache;
  const stored = (await store.get<LibraryEntry[]>(STORE_KEY)) ?? [];
  // Une autre lecture ou un enregistrement a pu aboutir pendant l'attente.
  if (cache === null) {
    persisted = stored;
    setCache(stored);
  }
  return cache ?? stored;
}

// Lecture synchrone du cache : null tant que loadLibrary/prefetchLibrary
// n'a pas résolu au moins une fois.
export function getCachedLibrary(): LibraryEntry[] | null {
  return cache;
}

// Réchauffe le cache au lancement. À appeler pendant le splash.
export function prefetchLibrary(): Promise<LibraryEntry[]> {
  return loadLibrary();
}

export async function saveLibrary(entries: LibraryEntry[]): Promise<void> {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  const stamped = stampUpdated(entries);
  persisted = stamped;
  setCache(stamped);
  await store.set(STORE_KEY, stamped);
  await store.save();
}

// Pose updatedAt sur les seules entrées qui ont changé depuis le dernier
// enregistrement, pour que la fusion à l'import sache laquelle des deux
// versions est la plus récente. Centralisé ici : les appelants n'ont rien à
// faire.
function stampUpdated(entries: LibraryEntry[]): LibraryEntry[] {
  const previous = new Map(persisted.map((e) => [e.infoHash, e]));
  const now = Date.now();
  return entries.map((entry) => {
    const before = previous.get(entry.infoHash);
    if (before && sameEntry(before, entry)) return entry;
    return { ...entry, updatedAt: now };
  });
}

function sameEntry(a: LibraryEntry, b: LibraryEntry): boolean {
  const strip = ({ updatedAt: _, ...rest }: LibraryEntry) => rest;
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
const SAVE_DELAY = 400;

// Modifie la bibliothèque à partir de son état courant. L'écriture disque est
// différée après une période de silence, pour regrouper les rafales de coches.
export function updateLibrary(change: (prev: LibraryEntry[]) => LibraryEntry[]): void {
  if (cache === null) {
    void loadLibrary().then(() => updateLibrary(change));
    return;
  }
  setCache(change(cache));
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flushLibrary, SAVE_DELAY);
}

// Force l'écriture en attente (ex. à la fermeture de la page).
export function flushLibrary(): void {
  if (!saveTimer || cache === null) return;
  void saveLibrary(cache);
}

export interface RecordDownloadInput {
  infoHash: string;
  title: string;
  provider: LibraryProvider;
  category: number;
  size: number;
  magnetId?: number;
  files: DebridFile[];
  enriched: boolean;
  tmdb?: TmdbMeta;
  releaseName?: string;
}

// Upsert par infoHash. Préserve l'état de visionnage d'une entrée existante et
// migre la coche globale vers le fichier vidéo unique dès l'enrichissement.
export async function recordDownload(input: RecordDownloadInput): Promise<void> {
  await loadLibrary();
  // Relu après l'attente : un autre ajout a pu passer entre-temps.
  const entries = cache ?? [];
  const existing = entries.find((e) => e.infoHash === input.infoHash);

  const next: LibraryEntry = {
    infoHash: input.infoHash,
    title: input.title,
    provider: input.provider,
    category: input.category,
    size: input.size,
    addedAt: existing?.addedAt ?? Date.now(),
    magnetId: input.magnetId ?? existing?.magnetId,
    files: input.enriched ? input.files : (existing?.files ?? input.files),
    enriched: input.enriched || (existing?.enriched ?? false),
    watched: { ...(existing?.watched ?? {}) },
    tmdb: input.tmdb ?? existing?.tmdb,
    releaseName: input.releaseName ?? existing?.releaseName,
  };

  migrateWholeToSingle(next);

  const updated = existing
    ? entries.map((e) => (e.infoHash === input.infoHash ? next : e))
    : [...entries, next];
  await saveLibrary(updated);
}

// Si l'entrée vient d'être enrichie avec un seul fichier vidéo, reporte la
// coche globale (__whole__) sur ce fichier puis nettoie la clé sentinelle.
function migrateWholeToSingle(entry: LibraryEntry): void {
  if (!entry.enriched) return;
  const vids = videoFiles(entry);
  if (vids.length === 1 && entry.watched[WHOLE] !== undefined) {
    entry.watched[vids[0].name] = entry.watched[WHOLE];
  }
  delete entry.watched[WHOLE];
}

// Applique une liste de fichiers récupérée depuis AllDebrid à une entrée non
// enrichie, en préservant la coche globale posée avant l'enrichissement.
export function applyEnrichment(entry: LibraryEntry, files: DebridFile[]): LibraryEntry {
  const next: LibraryEntry = {
    ...entry,
    files,
    enriched: true,
    watched: { ...entry.watched },
  };
  migrateWholeToSingle(next);
  return next;
}

// Retire des fichiers d'une entrée (par lien) et nettoie leur état de
// visionnage. Retourne l'entrée telle quelle si aucun lien ne correspond,
// null s'il ne reste plus aucun fichier vidéo (l'entrée doit être supprimée).
export function removeFilesByLink(entry: LibraryEntry, links: Set<string>): LibraryEntry | null {
  if (!entry.files.some((f) => links.has(f.link))) return entry;
  const watched = { ...entry.watched };
  const files = entry.files.filter((f) => {
    if (!links.has(f.link)) return true;
    delete watched[f.name];
    return false;
  });
  const next = { ...entry, files, watched };
  return videoFiles(next).length === 0 ? null : next;
}

// Cache indexé sur le tableau `files` : la référence reste stable tant que
// l'entrée n'est pas ré-enrichie (cocher un épisode ne touche que `watched`),
// donc le filtre n'est calculé qu'une fois par liste de fichiers.
const videoFilesCache = new WeakMap<DebridFile[], DebridFile[]>();

export function videoFiles(entry: LibraryEntry): DebridFile[] {
  const cached = videoFilesCache.get(entry.files);
  if (cached) return cached;
  const vids = entry.files.filter((f) => isVideoFile(f.name));
  videoFilesCache.set(entry.files, vids);
  return vids;
}

export function isSeries(entry: LibraryEntry): boolean {
  return entry.enriched && videoFiles(entry).length > 1;
}

// Les entrées C411 / Nyaa n'ont pas de métadonnées TMDB (contrairement à
// Découverte) : on propose de les compléter manuellement.
export function canEnrichTmdb(entry: LibraryEntry): boolean {
  return !entry.tmdb && (entry.provider === "c411" || entry.provider === "nyaa");
}

// Label court saison+épisode pour l'UI (ex. "S2E4", "S3"). Null si rien détecté.
export function episodeLabel(name: string): string | null {
  const base = name.split("/").pop() ?? name;
  const m = base.match(/\bS(\d{1,2})[ ._-]?E(\d{1,3})\b/i);
  if (m) return `S${parseInt(m[1], 10)}E${parseInt(m[2], 10)}`;
  const s = seasonOf(name);
  // Numérotation anime sans marqueur SxxEyy : "E30", "Ep 30", "Épisode 30"
  // ou " - 30 " suivi d'un séparateur (évite les années et résolutions).
  const e =
    base.match(/\b(?:E|Ep|Episode)[ ._]?(\d{1,3})\b/i) ??
    base.match(/[ ._]-[ ._](\d{1,3})(?=[ ._]|$)/);
  if (e) return s !== null ? `S${s}E${parseInt(e[1], 10)}` : `E${parseInt(e[1], 10)}`;
  if (s !== null) return `S${s}`;
  return null;
}

// Numéro d'épisode déduit du nom de fichier. Null si rien détecté.
export function episodeOf(name: string): number | null {
  const base = name.split("/").pop() ?? name;
  const m =
    base.match(/\bS\d{1,2}[ ._-]?E(\d{1,3})\b/i) ??
    base.match(/\b(?:E|Ep|Episode)[ ._]?(\d{1,3})\b/i) ??
    // Numérotation absolue (anime) jusqu'à 4 chiffres, sauf une année isolée.
    base.match(/[ ._]-[ ._](?!(?:19|20)\d{2}(?:[ ._]|$))(\d{1,4})(?=[ ._]|$)/);
  return m ? parseInt(m[1], 10) : null;
}

// Numéro de saison déduit du nom de fichier (S01E02, Saison 1, Season 1...).
// Retourne null si aucun marqueur de saison n'est trouvé.
export function seasonOf(name: string): number | null {
  const base = name.split("/").pop() ?? name;
  const m =
    base.match(/\bS(\d{1,2})[ ._-]?E\d{1,3}\b/i) ??
    base.match(/\b(?:saison|season)[ ._-]?(\d{1,2})\b/i) ??
    base.match(/\bS(\d{1,2})\b/i);
  return m ? parseInt(m[1], 10) : null;
}

export interface SeasonGroup {
  season: number | null;
  files: DebridFile[];
}

// Regroupe les fichiers vidéo par saison, triés par numéro croissant
// (les fichiers sans saison détectée vont en dernier).
export function groupBySeason(files: DebridFile[]): SeasonGroup[] {
  const map = new Map<number | null, DebridFile[]>();
  for (const f of files) {
    const s = seasonOf(f.name);
    if (!map.has(s)) map.set(s, []);
    map.get(s)!.push(f);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] ?? Infinity) - (b[0] ?? Infinity))
    .map(([season, files]) => ({ season, files }));
}

// Vrai si l'entrée contient au moins deux saisons distinctes.
export function hasMultipleSeasons(entry: LibraryEntry): boolean {
  const groups = groupBySeason(videoFiles(entry));
  return groups.filter((g) => g.season !== null).length > 1;
}

// Marque (ou démarque) un ensemble de fichiers comme vus.
export function setFilesWatched(
  entry: LibraryEntry,
  names: string[],
  value: boolean,
): LibraryEntry {
  const watched = { ...entry.watched };
  for (const n of names) watched[n] = value;
  return { ...entry, watched };
}

export function isWholeWatched(entry: LibraryEntry): boolean {
  const vids = videoFiles(entry);
  if (vids.length === 0) return entry.watched[WHOLE] ?? false;
  return vids.every((f) => entry.watched[f.name]);
}

export function setWholeWatched(entry: LibraryEntry, value: boolean): LibraryEntry {
  const watched: Record<string, boolean> = {};
  const vids = videoFiles(entry);
  if (vids.length === 0) {
    watched[WHOLE] = value;
  } else {
    for (const f of vids) watched[f.name] = value;
  }
  return { ...entry, watched };
}

export function toggleFile(entry: LibraryEntry, name: string): LibraryEntry {
  return { ...entry, watched: { ...entry.watched, [name]: !entry.watched[name] } };
}

export function watchedCount(entry: LibraryEntry): number {
  return videoFiles(entry).filter((f) => entry.watched[f.name]).length;
}

export function totalCount(entry: LibraryEntry): number {
  return videoFiles(entry).length;
}

// Premier fichier vidéo non encore vu (pour le bouton « Reprendre »).
export function nextUnwatched(entry: LibraryEntry): DebridFile | null {
  const sorted = groupBySeason(videoFiles(entry)).flatMap((g) => g.files);
  return sorted.find((f) => !entry.watched[f.name]) ?? null;
}

// Ratio de visionnage entre 0 et 1.
export function progressRatio(entry: LibraryEntry): number {
  const total = totalCount(entry);
  if (total === 0) return isWholeWatched(entry) ? 1 : 0;
  return watchedCount(entry) / total;
}

// ---------- Series grouping ----------

export interface SeriesGroup {
  tmdbId: number;
  tmdb: TmdbMeta;
  entries: LibraryEntry[];
}

export type DisplayItem =
  { type: "single"; entry: LibraryEntry } | { type: "group"; group: SeriesGroup };

// Best-guess season number for an entry: the season that has the most files.
// Falls back to the torrent title when no file name carries a season marker
// (single-episode files like "Rick and Morty - E06.mkv").
export function dominantSeason(entry: LibraryEntry): number | null {
  const groups = groupBySeason(videoFiles(entry));
  const withSeason = groups.filter((g) => g.season !== null);
  if (withSeason.length === 0) return seasonOf(entry.title);
  return withSeason.reduce(
    (best, g) => (g.files.length >= best.files.length ? g : best),
    withSeason[0],
  ).season;
}

// Groups entries sharing the same TMDB TV series id. Preserves relative order
// of first appearance; entries within each group are sorted by season.
// A single-entry group stays a group: la structure série existe dès le premier
// épisode ajouté, les saisons/épisodes suivants s'y rangent automatiquement.
export function groupLibraryEntries(entries: LibraryEntry[]): DisplayItem[] {
  const seen = new Map<number, SeriesGroup>();
  const items: DisplayItem[] = [];

  for (const entry of entries) {
    if (entry.tmdb?.mediaType === "tv") {
      const id = entry.tmdb.id;
      if (seen.has(id)) {
        seen.get(id)!.entries.push(entry);
      } else {
        const group: SeriesGroup = { tmdbId: id, tmdb: entry.tmdb, entries: [entry] };
        seen.set(id, group);
        items.push({ type: "group", group });
      }
    } else {
      items.push({ type: "single", entry });
    }
  }

  for (const item of items) {
    if (item.type === "group" && item.group.entries.length > 1) {
      item.group.entries.sort((a, b) => (dominantSeason(a) ?? 999) - (dominantSeason(b) ?? 999));
    }
  }

  return items;
}

export interface SeasonItem {
  entry: LibraryEntry;
  file: DebridFile;
}

export interface GroupSeason {
  season: number | null;
  items: SeasonItem[];
}

export function groupSeasons(group: SeriesGroup): GroupSeason[] {
  return seasonsOf(group.entries);
}

// Ventile tous les fichiers vidéo par saison, toutes entrées confondues : des
// épisodes téléchargés séparément rejoignent la même section de saison.
// Saison du nom de fichier, sinon saison dominante de l'entrée, sinon null
// (section "?"). Épisodes triés par numéro dans chaque saison.
export function seasonsOf(entries: LibraryEntry[]): GroupSeason[] {
  const map = new Map<number | null, SeasonItem[]>();
  for (const entry of entries) {
    const fallback = dominantSeason(entry);
    for (const file of videoFiles(entry)) {
      const s = seasonOf(file.name) ?? fallback;
      if (!map.has(s)) map.set(s, []);
      map.get(s)!.push({ entry, file });
    }
  }
  for (const items of map.values()) {
    items.sort(
      (a, b) => (episodeOf(a.file.name) ?? Infinity) - (episodeOf(b.file.name) ?? Infinity),
    );
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] ?? Infinity) - (b[0] ?? Infinity))
    .map(([season, items]) => ({ season, items }));
}

// Marque tous les fichiers d'une liste saison comme vus (ou non), entrée par
// entrée puisque l'état de visionnage vit sur chaque LibraryEntry.
export function setSeasonItemsWatched(
  items: SeasonItem[],
  value: boolean,
  onChange: (entry: LibraryEntry) => void,
): void {
  const byEntry = new Map<LibraryEntry, string[]>();
  for (const { entry, file } of items) {
    if (!byEntry.has(entry)) byEntry.set(entry, []);
    byEntry.get(entry)!.push(file.name);
  }
  for (const [entry, names] of byEntry) onChange(setFilesWatched(entry, names, value));
}

export interface LibraryCounts {
  all: number;
  done: number;
  todo: number;
}

// Compte les éléments affichés (séries regroupées) par filtre, en une seule
// passe. Un élément = une entrée hors-série, ou un id TMDB de série distinct
// (toutes les entrées d'une même série collapse en un item, cf.
// groupLibraryEntries). Une série dont certaines saisons sont vues et d'autres
// non compte dans `done` ET `todo`, d'où les Set séparés.
export function libraryCounts(entries: LibraryEntry[]): LibraryCounts {
  let allSingles = 0;
  let doneSingles = 0;
  let todoSingles = 0;
  const allTv = new Set<number>();
  const doneTv = new Set<number>();
  const todoTv = new Set<number>();
  for (const e of entries) {
    const tvId = e.tmdb?.mediaType === "tv" ? e.tmdb.id : null;
    const done = isWholeWatched(e);
    if (tvId !== null) {
      allTv.add(tvId);
      (done ? doneTv : todoTv).add(tvId);
    } else {
      allSingles++;
      if (done) doneSingles++;
      else todoSingles++;
    }
  }
  return {
    all: allSingles + allTv.size,
    done: doneSingles + doneTv.size,
    todo: todoSingles + todoTv.size,
  };
}

export function groupWatchedCount(group: SeriesGroup): number {
  return group.entries.reduce((s, e) => s + watchedCount(e), 0);
}

export function groupTotalCount(group: SeriesGroup): number {
  return group.entries.reduce((s, e) => s + totalCount(e), 0);
}

export function groupProgressRatio(group: SeriesGroup): number {
  const total = groupTotalCount(group);
  return total === 0 ? 0 : groupWatchedCount(group) / total;
}

export function groupIsWholeWatched(group: SeriesGroup): boolean {
  return group.entries.every((e) => isWholeWatched(e));
}

export function groupNextUnwatched(group: SeriesGroup): SeasonItem | null {
  for (const season of groupSeasons(group)) {
    const item = season.items.find((it) => !it.entry.watched[it.file.name]);
    if (item) return item;
  }
  return null;
}

export function groupSize(group: SeriesGroup): number {
  return group.entries.reduce((s, e) => s + e.size, 0);
}

export function groupAddedAt(group: SeriesGroup): number {
  return Math.max(...group.entries.map((e) => e.addedAt));
}
