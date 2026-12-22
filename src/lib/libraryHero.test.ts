import { describe, expect, it, vi } from "vitest";

vi.mock("@tauri-apps/plugin-store", () => ({
  LazyStore: class {
    async get() {
      return undefined;
    }
    async set() {}
    async save() {}
  },
}));

import type { LibraryEntry, TmdbMeta } from "./library";
import { heroTargets, subjectProgress } from "./libraryHero";

function meta(id: number, mediaType: TmdbMeta["mediaType"]): TmdbMeta {
  return { id, mediaType, title: "T", posterPath: null, year: "", voteAverage: 0, overview: "" };
}

function entry(infoHash: string, over: Partial<LibraryEntry> = {}): LibraryEntry {
  return {
    infoHash,
    title: infoHash,
    provider: "discover",
    category: 0,
    size: 0,
    addedAt: 0,
    files: [],
    enriched: true,
    watched: {},
    ...over,
  };
}

const files = ["Show.S01E01.mkv", "Show.S01E02.mkv"].map((name) => ({ name, link: name, size: 1 }));
const show = entry("show", { tmdb: meta(1, "tv"), files, watched: { "Show.S01E01.mkv": true } });
const film = entry("film", { tmdb: meta(2, "movie"), addedAt: 10 });

describe("heroTargets", () => {
  it("met en avant les séries à reprendre", () => {
    const [target, ...rest] = heroTargets([show, film], [{ tmdbId: 1, infoHash: null, at: 0 }], {});
    expect(rest).toEqual([]);
    expect(target.kind).toBe("resume");
    expect(target.next?.episode).toBe(2);
    expect(subjectProgress(target.subject)).toEqual({ watched: 1, total: 2 });
  });

  it("retombe sur le dernier ajout non vu, même sans fichier", () => {
    const [target] = heroTargets([show, film], [], {});
    expect(target.kind).toBe("recent");
    expect(target.subject).toEqual({ kind: "entry", entry: film });
    expect(target.next).toBeNull();
  });

  it("ignore les titres vus et ceux sans fiche TMDB", () => {
    const seen = { ...film, watched: { __whole__: true } };
    expect(heroTargets([seen, entry("raw", { addedAt: 99 })], [], {})).toEqual([]);
  });
});
