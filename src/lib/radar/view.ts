import { normalize } from "@/lib/normalizeTitle";
import type { MediaType } from "@/lib/tmdbItem";
import { isComplete } from "./evaluate";
import type { ContentKey, RadarAlert, RadarEntry, RadarMode } from "./types";
import { versionLabel } from "./versions";

export type RadarStatus = "released" | "partial" | "waiting" | "finished";

export interface RadarFilters {
  query: string;
  type: "all" | MediaType;
  state: "all" | RadarStatus;
  mode: "all" | RadarMode;
  inLibrary: boolean;
}

export type RadarStatusCounts = Record<RadarFilters["state"], number>;

// Ligne telle qu'affichée, une fois la bibliothèque prise en compte.
export interface RadarViewEntry extends RadarEntry {
  movieOwned?: boolean;
}

export interface RadarBlockItem {
  entry: RadarViewEntry;
  status: RadarStatus;
}

// Un contenu déjà en bibliothèque n'est plus à annoncer.
export function withoutOwned(entry: RadarEntry, owned: Set<ContentKey>): RadarViewEntry {
  return {
    ...entry,
    alerts: entry.alerts.filter((a) => !owned.has(a.content)),
    movieOwned: owned.has("movie"),
  };
}

// Les épisodes trouvés restent affichés une fois vus, jusqu'à ce que la ligne soit complète.
function foundStatus(entry: RadarViewEntry): RadarStatus | null {
  const complete = isComplete(entry);
  const alerts = complete ? entry.alerts.filter((a) => !a.seen) : entry.alerts;
  if (alerts.some((a) => a.level === "full")) return "released";
  if (alerts.length > 0) return "partial";
  if (!complete) return null;
  return entry.season === null && !entry.movieOwned ? "released" : "finished";
}

// Tant qu'elle n'est pas complète, une ligne reste ciblée, même avec des épisodes trouvés.
export function entryStatuses(entry: RadarViewEntry): RadarStatus[] {
  const found = foundStatus(entry);
  return [...(found ? [found] : []), ...(isComplete(entry) ? [] : ["waiting" as const])];
}

export function filterEntries(
  entries: RadarViewEntry[],
  filters: RadarFilters,
  inLibrary: (entry: RadarEntry) => boolean,
): RadarViewEntry[] {
  const query = normalize(filters.query);
  return entries.filter((entry) => {
    if (query && !normalize(entry.item.title).includes(query)) return false;
    if (filters.type !== "all" && entry.item.mediaType !== filters.type) return false;
    if (filters.mode !== "all" && entry.expectation.mode !== filters.mode) return false;
    if (filters.inLibrary && !inLibrary(entry)) return false;
    return filters.state === "all" || entryStatuses(entry).includes(filters.state);
  });
}

export function statusCounts(
  entries: RadarViewEntry[],
  filters: RadarFilters,
  inLibrary: (entry: RadarEntry) => boolean,
): RadarStatusCounts {
  const visible = filterEntries(entries, { ...filters, state: "all" }, inLibrary);
  const counts = { all: visible.length, released: 0, partial: 0, waiting: 0, finished: 0 };
  for (const entry of visible) for (const status of entryStatuses(entry)) counts[status]++;
  return counts;
}

export function splitBlocks(
  entries: RadarViewEntry[],
  state: RadarFilters["state"],
): {
  released: RadarBlockItem[];
  waiting: RadarBlockItem[];
  finished: RadarBlockItem[];
} {
  const sorted = [...entries].sort((a, b) => a.item.title.localeCompare(b.item.title, "fr"));
  const shown = (status: RadarStatus) => state === "all" || state === status;
  const itemsOf = (status: RadarStatus): RadarBlockItem[] =>
    shown(status)
      ? sorted.filter((e) => entryStatuses(e).includes(status)).map((entry) => ({ entry, status }))
      : [];
  return {
    released: [...itemsOf("released"), ...itemsOf("partial")],
    waiting: itemsOf("waiting"),
    finished: itemsOf("finished"),
  };
}

const episodeNumber = (content: ContentKey) => Number(content.slice(1));

export function formatEpisodes(numbers: number[]): string {
  const sorted = [...numbers].sort((a, b) => a - b);
  if (sorted.length === 1) return `épisode ${sorted[0]}`;
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (last - first === sorted.length - 1) return `épisodes ${first} à ${last}`;
  return `épisodes ${sorted.slice(0, -1).join(", ")} et ${last}`;
}

export function baselineLabel(entry: RadarEntry): string | null {
  if (entry.baseline.length === 0) return null;
  if (entry.season === null) return "Déjà sur C411";
  return `Déjà sur C411 : ${formatEpisodes(entry.baseline.map(episodeNumber))}`;
}

type NotifiedAlert = { entry: RadarEntry; alert: RadarAlert };

export interface RadarToastContent {
  level: RadarAlert["level"];
  label: string;
  title: string;
  detail: string;
  version: string | null;
  posters: (string | null)[];
}

const MAX_TOAST_POSTERS = 3;

function singleToast(
  { entry, alert }: NotifiedAlert,
  level: RadarAlert["level"],
): Omit<RadarToastContent, "level" | "posters"> {
  const { item, season } = entry;
  const version = versionLabel(alert.version);
  const isFull = level === "full";
  if (season === null) {
    return {
      label: isFull ? "Film disponible" : "Alternative disponible",
      title: item.title,
      detail: item.year,
      version,
    };
  }
  return {
    label: isFull ? "Nouvel épisode" : "Alternative disponible",
    title: item.title,
    detail: `Saison ${season}, épisode ${episodeNumber(alert.content)}`,
    version,
  };
}

export function radarToastContent(items: NotifiedAlert[]): RadarToastContent | null {
  if (items.length === 0) return null;
  const level = items.some((i) => i.alert.level === "full") ? "full" : "partial";
  const entries = [...new Map(items.map((i) => [i.entry.id, i.entry])).values()];
  const posters = entries.slice(0, MAX_TOAST_POSTERS).map((e) => e.item.posterPath);
  const contents = new Set(items.map((i) => `${i.entry.id}:${i.alert.content}`));
  if (contents.size === 1) return { level, posters, ...singleToast(items[0], level) };
  return {
    level,
    label: "Radar",
    title: `${contents.size} ${level === "full" ? "nouveautés" : "alternatives"}`,
    detail: entries.map((e) => e.item.title).join(", "),
    version: null,
    posters,
  };
}
