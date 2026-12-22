import type { Rarity } from "@/components/duckRandom";
import { SPECIES } from "@/components/duckSpecies";
import type { Effect, Variant } from "@/components/duckTypes";
import { CHRISTMAS } from "./christmas";

// Catalogue des canards de récompense: ils ne sortent jamais d'un tirage, ils
// se réclament dans le Canardex. Chaque récompense vise une métrique de
// progression et un seuil, et mémorise son déblocage sous sa propre clé de
// store dans duckdex.json.

export interface DexProgress {
  species: number; // espèces découvertes
  shiny: number; // espèces collectionnées en shiny
  // espèces colorables dont toutes les couleurs sont prises, par rareté
  familiesCommon: number;
  familiesUncommon: number;
  familiesRare: number;
  casinoJackpot: number; // 1 si le 777 est deja tombe au bandit manchot
}

export type RewardMetric = keyof DexProgress;

// Les récompenses de couleurs se gagnent rareté par rareté: chaque palier ne
// compte que les familles complètes de sa propre rareté.
export const FAMILY_METRIC: Partial<Record<Rarity, RewardMetric>> = {
  common: "familiesCommon",
  uncommon: "familiesUncommon",
  rare: "familiesRare",
};

// Les récompenses de couleurs et celles de collection ne se gagnent pas de la
// même façon: le Canardex les affiche dans deux sections distinctes.
export type RewardGroup = "colors" | "collection" | "casino" | "gift";

export interface DuckReward {
  id: string;
  name: string;
  scale: number;
  storeKey: string;
  group: RewardGroup;
  metric: RewardMetric;
  threshold: number;
  unit: string; // libellé du compteur de progression
  lockedHint: string;
  claimToast: string;
  christmasOnly?: boolean; // réclamable pendant la saison de Noël seulement
  inPool?: boolean; // se réclame dans la piscine, pas depuis le Canardex
  variant: () => Variant;
}

export const REWARDS: DuckReward[] = [
  {
    id: "canardex-santa",
    group: "gift",
    name: "Canard Père Noël",
    scale: 1.35,
    storeKey: "santa_claimed",
    metric: "species",
    threshold: 0,
    unit: "cadeau",
    lockedHint: "Un gros cadeau flotte au milieu de la piscine: clique dessus pour l'ouvrir.",
    claimToast: "Le Canard Père Noël est arrivé, cadeaux compris !",
    christmasOnly: true,
    inPool: true,
    variant: () => ({ body: "#FFD21E", beak: "#F5811F", acc: "santa", effect: "santa" }),
  },
  {
    id: "canardex-chameleon",
    group: "colors",
    name: "Canard Caméléon",
    scale: 1,
    storeKey: "chameleon_claimed",
    metric: "familiesCommon",
    threshold: 5,
    unit: "familles communes",
    lockedHint: "Complète les couleurs de 5 espèces communes.",
    claimToast: "Canard Caméléon a rejoint ta collection !",
    variant: () => ({
      body: "#8FD14F",
      beak: "#F5811F",
      acc: "none",
      pattern: "scales",
      effect: "chameleon",
    }),
  },
  {
    id: "canardex-peacock",
    group: "colors",
    name: "Canard Paon",
    scale: 1.2,
    storeKey: "peacock_claimed",
    metric: "familiesUncommon",
    threshold: 5,
    unit: "familles peu communes",
    lockedHint: "Complète les couleurs de 5 espèces peu communes.",
    claimToast: "Canard Paon déploie sa roue !",
    variant: () => ({ body: "#2E6B5E", beak: "#F5811F", acc: "none", effect: "peacock" }),
  },
  {
    id: "canardex-phoenix",
    group: "colors",
    name: "Canard Phénix Chromatique",
    scale: 1.7,
    storeKey: "phoenix_claimed",
    metric: "familiesRare",
    threshold: 5,
    unit: "familles rares",
    lockedHint: "Complète les couleurs de 5 espèces rares.",
    claimToast: "Le Phénix Chromatique renaît de ses cendres !",
    variant: () => ({
      body: "#FFF3D6",
      beak: "#E8B93C",
      acc: "none",
      pattern: "ember",
      effect: "phoenix",
    }),
  },
  {
    id: "canardex-reward",
    group: "collection",
    name: "Canard Supernova",
    scale: 1.15,
    storeKey: "reward_claimed",
    metric: "species",
    threshold: SPECIES.length,
    unit: "espèces",
    lockedHint: `Découvre les ${SPECIES.length} espèces.`,
    claimToast: "Canard Supernova a rejoint ta collection !",
    variant: () => ({
      body: "#1B1035",
      beak: "#FFD21E",
      acc: "halo",
      pattern: "galaxy",
      effect: "nova",
    }),
  },
  {
    id: "canardex-god",
    group: "collection",
    name: "Zeus, le Dieu Canard",
    scale: 1.7,
    storeKey: "god_claimed",
    metric: "shiny",
    threshold: SPECIES.length,
    unit: "shiny",
    lockedHint: `Collectionne la version shiny des ${SPECIES.length} espèces.`,
    claimToast: "Zeus, le Dieu Canard descend de l'Olympe !",
    variant: () => ({ body: "#F4EFE4", beak: "#E8B93C", acc: "laurel", effect: "godly" }),
  },
  {
    id: "canardex-croupier",
    group: "casino",
    name: "Canard Croupier",
    scale: 1.4,
    storeKey: "croupier_claimed",
    metric: "casinoJackpot",
    threshold: 1,
    unit: "jackpot",
    lockedHint: "Aligne les trois 777 au bandit manchot.",
    claimToast: "Le Canard Croupier ouvre sa table !",
    variant: () => ({
      body: "#5E0E20",
      beak: "#F5811F",
      acc: "bowtie",
      accColor: "#1A1A1A",
      pattern: "neon",
      effect: "croupier",
    }),
  },
  {
    // cadeau: seuil à 0, donc réclamable dès la première ouverture du Canardex
    id: "canardex-coincoin",
    group: "gift",
    name: "MrCoinCoin",
    scale: 1.25,
    storeKey: "coincoin_claimed",
    metric: "species",
    threshold: 0,
    unit: "cadeau",
    lockedHint: "Un cadeau: rien à faire, il suffit de le réclamer.",
    claimToast: "MrCoinCoin arrive avec les feux d'artifice !",
    variant: () => ({
      body: "#7A4A2A",
      beak: "#E8A33C",
      acc: "coincoin",
      pattern: "mallard",
      effect: "birthday",
    }),
  },
];

export const REWARDS_BY_ID = new Map(REWARDS.map((r) => [r.id, r]));
export const SANTA_REWARD = REWARDS_BY_ID.get("canardex-santa")!;
export const COLOR_REWARDS = REWARDS.filter((r) => r.group === "colors");
export const COLLECTION_REWARDS = REWARDS.filter((r) => r.group === "collection");
export const CASINO_REWARDS = REWARDS.filter((r) => r.group === "casino");
export const GIFT_REWARDS = REWARDS.filter((r) => r.group === "gift");

// Hors saison, le cadeau de Noël ne se réclame plus: seuls ceux qui l'ont déjà
// pris continuent de voir sa carte.
export function isRewardOffered(r: DuckReward, christmas: boolean = CHRISTMAS): boolean {
  return !r.christmasOnly || christmas;
}

// Récompenses que le Canardex propose lui-même: ni déjà prises, ni hors saison,
// ni cachées dans la piscine.
export function isClaimableInDex(r: DuckReward, claimed: boolean, p: DexProgress): boolean {
  if (claimed || r.inPool || !isRewardOffered(r)) return false;
  const { done, total } = rewardProgress(r, p);
  return done >= total;
}

// Progression affichée sur une carte, plafonnée au seuil: le compteur de
// familles peut dépasser 5 sans que la carte affiche 8/5.
export function rewardProgress(r: DuckReward, p: DexProgress): { done: number; total: number } {
  return { done: Math.min(p[r.metric], r.threshold), total: r.threshold };
}

// La récompense que ce nombre exact de familles complètes dans cette rareté
// vient de débloquer, s'il y en a.
export function familyRewardAt(rarity: Rarity, families: number): DuckReward | undefined {
  const metric = FAMILY_METRIC[rarity];
  return metric ? REWARDS.find((r) => r.metric === metric && r.threshold === families) : undefined;
}

const REWARD_EFFECTS = new Set<Effect>(REWARDS.map((r) => r.variant().effect!));

// Une récompense n'est pas une espèce: la re-sauvegarder ne doit rien débloquer.
export function isRewardEffect(e?: Effect): boolean {
  return !!e && REWARD_EFFECTS.has(e);
}
