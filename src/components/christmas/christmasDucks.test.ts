import { afterEach, describe, expect, it, vi } from "vitest";
import { getRarity, randomVariant } from "../duckRandom";
import { CHRISTMAS_SPECIES, SPECIES, SPECIES_BY_ID, speciesOf } from "../duckSpecies";
import { isChristmasDuck } from "./christmasDucks";
import { rollPoolDuck } from "@/game/poolDuck";

afterEach(() => vi.restoreAllMocks());

describe("canards de Noël", () => {
  it("sont quatre, rares, et se reconnaissent à leur apparence", () => {
    expect(CHRISTMAS_SPECIES.map((s) => s.id)).toEqual([
      "renne",
      "bonhommeneige",
      "lutin",
      "sapin",
    ]);
    for (const s of CHRISTMAS_SPECIES) {
      expect(speciesOf(s.preview)).toBe(s.id);
      expect(getRarity(s.preview)).toBe("rare");
      expect(SPECIES_BY_ID.get(s.id)).toBe(s);
    }
  });

  it("restent hors du total du Canardex", () => {
    const ids = new Set(SPECIES.map((s) => s.id));
    expect(CHRISTMAS_SPECIES.some((s) => ids.has(s.id))).toBe(false);
  });

  it("n'apparaissent dans le bassin qu'en saison", () => {
    const count = (christmas: boolean) =>
      Array.from({ length: 5000 }, () => rollPoolDuck(christmas)).filter(isChristmasDuck).length;
    expect(count(false)).toBe(0);
    const inSeason = count(true);
    expect(inSeason).toBeGreaterThan(250);
    expect(inSeason).toBeLessThan(550);
  });

  it("ne sortent jamais du tirage des cartes et du casino", () => {
    expect(Array.from({ length: 5000 }, randomVariant).some(isChristmasDuck)).toBe(false);
  });
});
