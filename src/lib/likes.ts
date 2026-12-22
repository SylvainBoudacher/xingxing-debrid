import type { TmdbItem } from "@/lib/tmdbItem";
import { LazyStore } from "@tauri-apps/plugin-store";

export interface LikedItem {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  originalTitle: string;
  posterPath: string | null;
  year: string;
  voteAverage: number;
  overview: string;
  genreIds?: number[];
  likedAt: number;
}

const store = new LazyStore("likes.json", { defaults: {}, autoSave: false });

// Source de vérité des favoris, lue une seule fois sur disque. Toute écriture
// part de cette liste, jamais d'une copie gardée par une page.
let cache: LikedItem[] | null = null;
const listeners = new Set<() => void>();

function setCache(items: LikedItem[]): void {
  cache = items;
  listeners.forEach((l) => l());
}

export function subscribeLikes(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Lecture synchrone : null tant que getLikes n'a pas résolu. */
export function getCachedLikes(): LikedItem[] | null {
  return cache;
}

export async function getLikes(): Promise<LikedItem[]> {
  if (cache !== null) return cache;
  const stored = (await store.get<LikedItem[]>("items")) ?? [];
  // Une autre lecture a pu aboutir pendant l'attente.
  if (cache === null) setCache(stored);
  return cache ?? stored;
}

async function updateLikes(change: (prev: LikedItem[]) => LikedItem[]): Promise<void> {
  await getLikes();
  // Relu après l'attente : un autre changement a pu passer entre-temps.
  const next = change(cache ?? []);
  setCache(next);
  await store.set("items", next);
  await store.save();
}

export function likeKey(item: Pick<LikedItem, "mediaType" | "id">): string {
  return `${item.mediaType}-${item.id}`;
}

export function toggleLike(item: TmdbItem): Promise<void> {
  const key = likeKey(item);
  return updateLikes((prev) =>
    prev.some((l) => likeKey(l) === key)
      ? prev.filter((l) => likeKey(l) !== key)
      : [{ ...item, likedAt: Date.now() }, ...prev],
  );
}

/** Fusionne une liste importée sans doublons. Renvoie le nombre d'ajouts. */
export async function importLikes(imported: LikedItem[]): Promise<number> {
  let added: LikedItem[] = [];
  await updateLikes((prev) => {
    const keys = new Set(prev.map(likeKey));
    added = imported.filter((l) => !keys.has(likeKey(l)));
    return [...added, ...prev];
  });
  return added.length;
}

// Valide un JSON importe et retourne les items exploitables
export function parseLikesJson(raw: string): LikedItem[] {
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error("Format invalide");
  return data
    .filter(
      (e): e is LikedItem =>
        e &&
        typeof e.id === "number" &&
        (e.mediaType === "movie" || e.mediaType === "tv") &&
        typeof e.title === "string",
    )
    .map((e) => ({
      id: e.id,
      mediaType: e.mediaType,
      title: e.title,
      originalTitle: typeof e.originalTitle === "string" ? e.originalTitle : "",
      posterPath: typeof e.posterPath === "string" ? e.posterPath : null,
      year: typeof e.year === "string" ? e.year : "",
      voteAverage: typeof e.voteAverage === "number" ? e.voteAverage : 0,
      overview: typeof e.overview === "string" ? e.overview : "",
      genreIds: Array.isArray(e.genreIds)
        ? e.genreIds.filter((g: unknown) => typeof g === "number")
        : undefined,
      likedAt: typeof e.likedAt === "number" ? e.likedAt : Date.now(),
    }));
}
