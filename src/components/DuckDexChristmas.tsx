import { motion } from "motion/react";
import { CHRISTMAS } from "@/lib/christmas";
import type { DexEntries } from "@/lib/duckDex";
import { DuckDexTile } from "./DuckDexTile";
import { CHRISTMAS_SPECIES } from "./duckSpecies";

// Section Noël du Canardex. Hors saison, elle ne reste que pour ceux qui ont
// attrapé au moins un de ces canards.
export function DuckDexChristmas({ entries }: { entries: DexEntries }) {
  const found = CHRISTMAS_SPECIES.filter((s) => entries[s.id]?.length).length;
  if (!CHRISTMAS && !found) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.38, ease: "easeOut" }}
      className="mb-5"
    >
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Noël · {found}/{CHRISTMAS_SPECIES.length}
      </p>
      <p className="mb-2 text-[11px] text-zinc-500">
        Ils nagent dans la piscine pendant les fêtes et ne comptent pas dans le total des espèces.
      </p>
      <div className="grid grid-cols-4 gap-2">
        {CHRISTMAS_SPECIES.map((s, i) => (
          <DuckDexTile
            key={s.id}
            species={s}
            colorCount={entries[s.id]?.length ?? 0}
            delay={0.42 + i * 0.03}
          />
        ))}
      </div>
    </motion.div>
  );
}
