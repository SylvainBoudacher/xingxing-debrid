import type { Effect, Variant } from "../duckTypes";

// Les quatre canards de Noël. Leur effet suffit à les identifier : ils ne font
// pas partie des espèces du Canardex, dont l'objectif doit rester atteignable
// toute l'année.
export const CHRISTMAS_DUCKS: { id: string; name: string; variant: Variant }[] = [
  {
    id: "renne",
    name: "Canard Renne",
    variant: { body: "#A66A3A", beak: "#D9822B", acc: "reindeer", effect: "reindeer" },
  },
  {
    id: "bonhommeneige",
    name: "Canard de Neige",
    variant: { body: "#EAF2FC", beak: "#F07A1A", acc: "snowman", effect: "snowman" },
  },
  {
    id: "lutin",
    name: "Canard Lutin",
    variant: { body: "#FFD21E", beak: "#F5811F", acc: "elf", effect: "elf" },
  },
  {
    id: "sapin",
    name: "Canard Sapin",
    variant: { body: "#2E9B57", beak: "#F5811F", acc: "fir", effect: "fir" },
  },
];

const ID_BY_EFFECT = new Map<Effect | undefined, string>(
  CHRISTMAS_DUCKS.map((d) => [d.variant.effect, d.id]),
);

export function christmasDuckId(v: Variant): string | undefined {
  return ID_BY_EFFECT.get(v.effect);
}

export function isChristmasDuck(v: Variant): boolean {
  return ID_BY_EFFECT.has(v.effect);
}

export function randomChristmasDuck(): Variant {
  return { ...CHRISTMAS_DUCKS[(Math.random() * CHRISTMAS_DUCKS.length) | 0].variant };
}
