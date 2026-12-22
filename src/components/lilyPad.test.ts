import { describe, expect, it } from "vitest";
import { activePads, makeLilyPads } from "./lilyPad";

describe("activePads", () => {
  it("garde les deux nénuphars hors décor d'hiver", () => {
    expect(activePads(makeLilyPads(), false).map((p) => p.flower)).toEqual([true, false]);
  });

  it("sort les cinq plaques de glace en hiver", () => {
    expect(activePads(makeLilyPads(), true)).toHaveLength(5);
  });
});
