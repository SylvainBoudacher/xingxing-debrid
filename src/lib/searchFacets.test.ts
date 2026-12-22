import { describe, expect, it } from "vitest";
import type { SearchResult } from "./search";
import { NO_FILTERS, countFacets, filterResults, listTeams, parseResults } from "./searchFacets";

function result(title: string, category: number): SearchResult {
  return { title, category, size: 1, seeders: 1, leechers: 0, guid: title };
}

const parsed = parseResults([
  result("Film.Alpha.2024.MULTi.1080p.WEB.H265-AAA", 2000),
  result("Film.Beta.2024.MULTi.2160p.WEB.H265-AAA", 2060),
  result("Serie.Gamma.S01E02.FRENCH.1080p.WEB.H264-BBB", 5000),
  result("Album Delta FLAC", 3000),
]);
const titles = (list: typeof parsed) => list.map((p) => p.result.title.split(".")[1] ?? "Delta");

describe("countFacets", () => {
  it("compte par groupe, qualité et codec", () => {
    const { groups, qualities, codecs } = countFacets(parsed);
    expect(groups.get(2000)).toBe(2);
    expect(groups.get(5000)).toBe(1);
    expect(qualities.get("1080p")).toBe(2);
    expect([...codecs.values()].sort()).toEqual([1, 2]);
  });
});

describe("filterResults", () => {
  it("garde tout sans filtre", () => {
    expect(filterResults(parsed, NO_FILTERS)).toHaveLength(4);
  });

  it("cumule les valeurs d'un même filtre", () => {
    const list = filterResults(parsed, { ...NO_FILTERS, categories: [2000, 5000] });
    expect(titles(list)).toEqual(["Alpha", "Beta", "Gamma"]);
  });

  it("croise les filtres entre eux et écarte les titres sans qualité", () => {
    const list = filterResults(parsed, { ...NO_FILTERS, categories: [2000], qualities: ["1080p"] });
    expect(titles(list)).toEqual(["Alpha"]);
    expect(titles(filterResults(parsed, { ...NO_FILTERS, qualities: ["1080p"] }))).toEqual([
      "Alpha",
      "Gamma",
    ]);
  });
});

describe("listTeams", () => {
  it("liste les teams sans doublon, triées", () => {
    const list = parseResults(
      ["[Zeta] A - 01", "[Alpha] A - 01", "[Zeta] A - 02"].map((t) => result(t, 2060)),
    );
    expect(listTeams(list)).toEqual(["Alpha", "Zeta"]);
  });
});
