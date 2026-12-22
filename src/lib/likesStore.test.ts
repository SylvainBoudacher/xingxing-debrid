import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LikedItem } from "./likes";

// Store en mémoire pour remplacer le LazyStore de Tauri. Les valeurs sont
// clonées, comme à travers l'IPC.
const backing = new Map<string, unknown>();

vi.mock("@tauri-apps/plugin-store", () => ({
  LazyStore: class {
    async get(key: string) {
      return structuredClone(backing.get(key));
    }
    async set(key: string, value: unknown) {
      backing.set(key, structuredClone(value));
    }
    async save() {}
  },
}));

function item(id: number, mediaType: "movie" | "tv" = "movie"): LikedItem {
  return {
    id,
    mediaType,
    title: `Titre ${id}`,
    originalTitle: "",
    posterPath: null,
    year: "2024",
    voteAverage: 0,
    overview: "",
    likedAt: 1,
  };
}

const ids = (items: LikedItem[] | null) => items?.map((l) => l.id);
const onDisk = () => ids((backing.get("items") as LikedItem[] | undefined) ?? []);

// Module rechargé à chaque test : la liste y est gardée en mémoire.
let lib: typeof import("./likes");

beforeEach(async () => {
  backing.clear();
  vi.resetModules();
  lib = await import("./likes");
});

describe("toggleLike", () => {
  it("ajoute en tête de liste, puis retire", async () => {
    backing.set("items", [item(1)]);
    await lib.toggleLike(item(2));
    expect(onDisk()).toEqual([2, 1]);
    await lib.toggleLike(item(1));
    expect(onDisk()).toEqual([2]);
  });

  it("distingue un film et une série de même id", async () => {
    await lib.toggleLike(item(1, "movie"));
    await lib.toggleLike(item(1, "tv"));
    expect(onDisk()).toEqual([1, 1]);
  });

  it("appelé avant la première lecture, garde la liste du disque", async () => {
    backing.set("items", [item(1)]);
    await Promise.all([lib.toggleLike(item(2)), lib.toggleLike(item(3))]);
    expect(onDisk()).toEqual([3, 2, 1]);
  });
});

describe("importLikes", () => {
  it("ajoute les seuls nouveaux contenus et renvoie leur nombre", async () => {
    backing.set("items", [item(1)]);
    expect(await lib.importLikes([item(1), item(2)])).toBe(1);
    expect(onDisk()).toEqual([2, 1]);
  });

  it("n'est pas effacé par le favori suivant", async () => {
    await lib.getLikes();
    await lib.importLikes([item(1)]);
    await lib.toggleLike(item(2));
    expect(onDisk()).toEqual([2, 1]);
  });
});

describe("subscribeLikes", () => {
  it("prévient les abonnés avec la liste à jour", async () => {
    await lib.getLikes();
    const seen: (number[] | undefined)[] = [];
    lib.subscribeLikes(() => seen.push(ids(lib.getCachedLikes())));
    await lib.toggleLike(item(1));
    expect(seen).toEqual([[1]]);
  });
});
