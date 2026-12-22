// Tirage d'un canard du bassin. Symetrique de rollRewards() pour les cartes de
// fin de run: le tirage brut passe par le pity avant d'entrer dans le bassin,
// avec ses propres compteurs et ses propres courbes (voir POOL_CURVES).

import { randomChristmasDuck } from "@/components/christmas/christmasDucks";
import { randomVariant } from "@/components/duckRandom";
import type { Variant } from "@/components/duckTypes";
import { CHRISTMAS } from "@/lib/christmas";
import { dexSnapshot, pityState, savePityState } from "@/lib/duckDex";
import { applyPity, POOL_CURVES } from "./pity";

// En saison, un canard du bassin sur douze environ est un canard de Noel. Il
// passe a cote du pity, qui ne connait que les especes permanentes.
const CHRISTMAS_RATE = 0.08;

export function rollPoolDuck(christmas: boolean = CHRISTMAS): Variant {
  if (christmas && Math.random() < CHRISTMAS_RATE) return randomChristmasDuck();
  const state = pityState("pool");
  const { cards, next } = applyPity([randomVariant()], dexSnapshot(), state, POOL_CURVES);
  // applyPity renvoie l'etat inchange tant que le cache du dex est froid
  if (next !== state) savePityState("pool", next);
  return cards[0];
}
