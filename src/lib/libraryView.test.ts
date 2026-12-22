import { describe, expect, it } from "vitest";
import { groupLibraryEntries, type LibraryEntry } from "./library";
import { countSelected, countTitles, selectedItemHashes, visibleEntries } from "./libraryView";

function entry(infoHash: string, over: Partial<LibraryEntry> = {}): LibraryEntry {
  return {
    infoHash,
    title: infoHash,
    provider: "c411",
    category: 2000,
    size: 1,
    addedAt: 1,
    files: [{ name: `${infoHash}.mkv`, size: 1, link: infoHash }],
    enriched: true,
    watched: {},
    ...over,
  };
}

const show = {
  id: 9,
  mediaType: "tv" as const,
  title: "Ma série",
  posterPath: null,
  year: "2024",
  voteAverage: 1,
  overview: "",
};
const library = [
  entry("bravo", { addedAt: 1, size: 3, watched: { "bravo.mkv": true } }),
  entry("alpha", { addedAt: 2, size: 1 }),
  entry("s1", { addedAt: 3, size: 2, tmdb: show }),
  entry("s2", { addedAt: 4, size: 4, tmdb: show }),
];
const hashes = (list: LibraryEntry[]) => list.map((e) => e.infoHash);
const all = { filter: "all", sort: "manual", query: "" } as const;

describe("visibleEntries", () => {
  it("garde l'ordre enregistré en tri manuel", () => {
    expect(hashes(visibleEntries(library, all))).toEqual(["bravo", "alpha", "s1", "s2"]);
  });

  it("trie par date, titre et taille", () => {
    expect(hashes(visibleEntries(library, { ...all, sort: "recent" }))[0]).toBe("s2");
    expect(hashes(visibleEntries(library, { ...all, sort: "title" }))[0]).toBe("alpha");
    expect(hashes(visibleEntries(library, { ...all, sort: "size" }))[0]).toBe("s2");
  });

  it("filtre selon ce qui est vu", () => {
    expect(hashes(visibleEntries(library, { ...all, filter: "done" }))).toEqual(["bravo"]);
    expect(visibleEntries(library, { ...all, filter: "todo" })).toHaveLength(3);
  });

  it("cherche dans le titre et le titre TMDB, sans casse ni espaces autour", () => {
    expect(hashes(visibleEntries(library, { ...all, query: "  MA SÉR " }))).toEqual(["s1", "s2"]);
    expect(hashes(visibleEntries(library, { ...all, query: "brav" }))).toEqual(["bravo"]);
  });
});

describe("sélection", () => {
  const items = groupLibraryEntries(library);

  it("ne compte une série que si toutes ses saisons sont cochées", () => {
    expect(countSelected(items, new Set(["alpha", "s1"]))).toBe(1);
    expect(countSelected(items, new Set(["alpha", "s1", "s2"]))).toBe(2);
  });

  it("étend la sélection à toute la série", () => {
    expect(selectedItemHashes(items, new Set(["s1"])).sort()).toEqual(["s1", "s2"]);
  });

  it("compte une série comme un seul titre", () => {
    expect(countTitles(library)).toBe(3);
  });
});
