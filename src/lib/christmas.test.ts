import { isChristmasSeason } from "@/lib/christmas";
import { describe, expect, it } from "vitest";

describe("isChristmasSeason", () => {
  it.each([
    ["30 novembre", new Date(2026, 10, 30, 23, 59), false],
    ["1er décembre", new Date(2026, 11, 1, 0, 0), true],
    ["31 décembre", new Date(2026, 11, 31, 23, 59), true],
    ["5 janvier", new Date(2027, 0, 5, 23, 59), true],
    ["6 janvier", new Date(2027, 0, 6, 0, 0), false],
    ["15 juillet", new Date(2027, 6, 15), false],
  ])("%s", (_, date, expected) => {
    expect(isChristmasSeason(date)).toBe(expected);
  });
});
