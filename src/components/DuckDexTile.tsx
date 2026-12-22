import { motion } from "motion/react";
import { DuckPreview } from "./DuckPreview";
import type { Rarity } from "./duckRandom";
import type { DuckSpecies } from "./duckSpecies";

const RARITY_RING: Record<Rarity, string> = {
  god: "ring-yellow-100/60",
  mythic: "ring-yellow-300/50",
  legendary: "ring-amber-400/40",
  rare: "ring-blue-400/40",
  uncommon: "ring-green-400/30",
  common: "ring-black/10 dark:ring-white/10",
};

// Case d'une espèce dans le Canardex. Sans onToggleShiny, l'espèce n'a pas de
// version shiny et la pastille n'apparaît pas.
export function DuckDexTile({
  species: s,
  colorCount,
  hasShiny = false,
  showShiny = false,
  onToggleShiny,
  delay,
}: {
  species: DuckSpecies;
  colorCount: number;
  hasShiny?: boolean;
  showShiny?: boolean;
  onToggleShiny?: () => void;
  delay: number;
}) {
  const found = colorCount > 0;
  const shinyShown = hasShiny && showShiny;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        duration: 0.25,
        delay,
        ease: "easeOut",
      }}
      className={`relative flex flex-col items-center gap-1 rounded-xl bg-white/70 dark:bg-zinc-800/60 px-2 py-3 ring-1 ${found ? RARITY_RING[s.rarity] : "ring-black/5 dark:ring-white/5"}`}
    >
      {found &&
        onToggleShiny &&
        (hasShiny ? (
          <button
            onClick={onToggleShiny}
            title={shinyShown ? "Afficher la version normale" : "Afficher la version shiny"}
            className={`shiny-orb absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 via-pink-400 to-amber-400 text-[8px] leading-none text-white shadow-sm ring-1 ${shinyShown ? "ring-fuchsia-300" : "ring-white/40"}`}
          >
            <span>✦</span>
          </button>
        ) : (
          <span
            title="Version shiny non collectionnée"
            className="absolute right-1.5 top-1.5 h-4 w-4 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20 bg-black/5 dark:bg-white/5"
          />
        ))}
      <span className={found ? "" : "brightness-0 opacity-25 dark:invert"}>
        <DuckPreview variant={shinyShown ? { ...s.preview, shiny: true } : s.preview} size={52} />
      </span>
      <p className="w-full truncate text-center text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
        {found ? s.name : "???"}
      </p>
      {/* emplacement réservé: sans lui les espèces à une seule couleur (les
          légendaires) font des cases plus courtes que les autres sections */}
      <p className="h-[13px] text-[10px] leading-[13px] text-zinc-400 dark:text-zinc-500">
        {found && s.maxColors > 1 ? `${colorCount}/${s.maxColors} couleurs` : ""}
      </p>
    </motion.div>
  );
}
