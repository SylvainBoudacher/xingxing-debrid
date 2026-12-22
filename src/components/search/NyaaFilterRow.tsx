import { NyaaSearchFilters } from "@/components/NyaaSearchFilters";
import type { NyaaDefaults } from "@/lib/nyaaDefaults";
import { AnimatePresence, motion } from "motion/react";

// Apparition en cascade des filtres nyaa sous la barre.
const pillStaggerVariants = {
  hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

const pillItemVariants = {
  hidden: { opacity: 0, y: -10, scale: 0.8 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 420, damping: 24 },
  },
};

interface NyaaFilterRowProps {
  visible: boolean;
  filters: NyaaDefaults;
  teamSuggestions: string[];
  onChange: (filters: NyaaDefaults) => void;
}

export function NyaaFilterRow({ visible, filters, teamSuggestions, onChange }: NyaaFilterRowProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nyaa-filters"
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={pillStaggerVariants}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <NyaaSearchFilters
            team={filters.team}
            quality={filters.quality}
            codec={filters.codec}
            language={filters.language}
            teamSuggestions={teamSuggestions}
            itemVariants={pillItemVariants}
            onTeam={(team) => onChange({ ...filters, team })}
            onQuality={(quality) => onChange({ ...filters, quality })}
            onCodec={(codec) => onChange({ ...filters, codec })}
            onLanguage={(language) => onChange({ ...filters, language })}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
