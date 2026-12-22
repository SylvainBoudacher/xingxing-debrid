import { markClaimed } from "./duckDex";
import type { DuckReward } from "./duckRewards";
import { refreshClaimableRewards } from "./duckRewardStatus";
import { upsertSavedDuck, type SavedDuck } from "./savedDucks";

// Range le canard d'une récompense dans la collection et la marque comme prise.
// Le faire entrer dans le bassin reste à la charge de l'appelant.
export async function claimReward(reward: DuckReward): Promise<SavedDuck> {
  const duck: SavedDuck = {
    id: reward.id,
    name: reward.name,
    variant: reward.variant(),
    scale: reward.scale,
    savedAt: Date.now(),
  };
  await upsertSavedDuck(duck);
  await markClaimed(reward.storeKey);
  await refreshClaimableRewards();
  return duck;
}
