import { describe, expect, it } from "vitest";
import { mangaStatus, seriesStatus } from "./posterStatus";

describe("seriesStatus", () => {
  it("décrit chaque étape du visionnage", () => {
    expect(seriesStatus(0, 0, 0)).toBeNull();
    expect(seriesStatus(0, 9, 1)).toBe("9 ép., à commencer");
    expect(seriesStatus(0, 18, 2)).toBe("2 saisons, à commencer");
    expect(seriesStatus(1, 9, 1)).toBe("1 épisode vu sur 9");
    expect(seriesStatus(3, 9, 1)).toBe("3 épisodes vus sur 9");
    expect(seriesStatus(9, 9, 1)).toBe("Série vue en entier");
  });
});

describe("mangaStatus", () => {
  it("décrit chaque étape de la lecture", () => {
    expect(mangaStatus(0, 0)).toBeNull();
    expect(mangaStatus(0, 1)).toBe("1 tome, à commencer");
    expect(mangaStatus(0, 41)).toBe("41 tomes, à commencer");
    expect(mangaStatus(1, 41)).toBe("1 tome lu sur 41");
    expect(mangaStatus(3, 41)).toBe("3 tomes lus sur 41");
    expect(mangaStatus(41, 41)).toBe("Lu en entier");
  });
});
