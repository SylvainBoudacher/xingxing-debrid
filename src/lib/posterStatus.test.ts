import { describe, expect, it } from "vitest";
import { seriesStatus } from "./posterStatus";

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
