import { parseRelease, type ParsedRelease } from "@/lib/parseRelease";
import type { SearchResult } from "@/lib/search";
import { getCategoryGroup } from "@/lib/searchCategories";

export const QUALITY_ORDER = ["4K", "2160p", "1080p", "720p", "480p"];

export interface ParsedResult {
  result: SearchResult;
  group: number;
  parsed: ParsedRelease;
}

export interface ResultFilterValues {
  categories: number[];
  qualities: string[];
  codecs: string[];
}

export const NO_FILTERS: ResultFilterValues = { categories: [], qualities: [], codecs: [] };

export interface FacetCounts {
  groups: Map<number, number>;
  qualities: Map<string, number>;
  codecs: Map<string, number>;
}

export function parseResults(results: SearchResult[]): ParsedResult[] {
  return results.map((r) => ({
    result: r,
    group: getCategoryGroup(r.category),
    parsed: parseRelease(r.title),
  }));
}

function increment<K>(counts: Map<K, number>, key: K) {
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

export function countFacets(results: ParsedResult[]): FacetCounts {
  const counts: FacetCounts = { groups: new Map(), qualities: new Map(), codecs: new Map() };
  for (const { group, parsed } of results) {
    increment(counts.groups, group);
    if (parsed.quality) increment(counts.qualities, parsed.quality);
    if (parsed.codec) increment(counts.codecs, parsed.codec);
  }
  return counts;
}

/** Un filtre vide laisse tout passer ; les filtres remplis se cumulent. */
export function filterResults(
  results: ParsedResult[],
  { categories, qualities, codecs }: ResultFilterValues,
): ParsedResult[] {
  return results.filter(
    ({ group, parsed }) =>
      (categories.length === 0 || categories.includes(group)) &&
      (qualities.length === 0 || (parsed.quality !== null && qualities.includes(parsed.quality))) &&
      (codecs.length === 0 || (parsed.codec !== null && codecs.includes(parsed.codec))),
  );
}

export function listTeams(results: ParsedResult[]): string[] {
  return [...new Set(results.map((p) => p.parsed.team).filter((t): t is string => !!t))].sort();
}
