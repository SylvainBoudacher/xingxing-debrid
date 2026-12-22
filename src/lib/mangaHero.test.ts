import { mangaHeroTargets } from "@/lib/mangaHero";
import type { MangaEntry, MangaVolume } from "@/lib/mangaLibrary";
import { describe, expect, it } from "vitest";

function volume(number: number, state: Partial<MangaVolume> = {}): MangaVolume {
  return { number, infoHash: "h", fileName: `${number}.cbz`, fileSize: 1, link: "", ...state };
}

function entry(
  mangaId: string,
  addedAt: number,
  volumes: MangaVolume[],
  extra: Partial<MangaEntry> = {},
): MangaEntry {
  return {
    mangaId,
    meta: {
      title: mangaId,
      coverFileName: "cover.jpg",
      year: "",
      status: "ongoing",
      lastVolume: null,
      description: "",
      tags: [],
    },
    volumes,
    addedAt,
    ...extra,
  };
}

const ids = (entries: MangaEntry[]) => mangaHeroTargets(entries).map((t) => t.entry.mangaId);

describe("mangaHeroTargets", () => {
  it("propose les lectures en cours, la plus récente d'abord", () => {
    const old = entry("old", 1, [volume(1, { read: true }), volume(2)], { updatedAt: 10 });
    const fresh = entry("fresh", 2, [volume(1, { lastPage: 4 })], { updatedAt: 20 });
    const untouched = entry("untouched", 30, [volume(1)]);
    const targets = mangaHeroTargets([old, untouched, fresh]);
    expect(targets.map((t) => [t.kind, t.entry.mangaId, t.next?.number])).toEqual([
      ["resume", "fresh", 1],
      ["resume", "old", 2],
    ]);
  });

  it("écarte les oeuvres lues en entier et s'arrête à trois", () => {
    const done = entry("done", 9, [volume(1, { read: true })]);
    const reading = [1, 2, 3, 4].map((n) => entry(`r${n}`, n, [volume(1, { lastPage: 0 })]));
    expect(ids([done, ...reading])).toEqual(["r4", "r3", "r2"]);
  });

  it("retombe sur le dernier ajout qui a une couverture", () => {
    const covered = entry("covered", 1, []);
    const bare = entry("bare", 2, [volume(1)]);
    bare.meta.coverFileName = null;
    expect(mangaHeroTargets([covered, bare])).toEqual([
      { kind: "recent", entry: covered, next: null },
    ]);
    expect(mangaHeroTargets([])).toEqual([]);
  });
});
