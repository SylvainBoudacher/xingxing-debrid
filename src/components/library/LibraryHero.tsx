import { LibraryHeroBackdrop } from "@/components/library/LibraryHeroBackdrop";
import { LibraryHeroInfo } from "@/components/library/LibraryHeroInfo";
import { LibraryHeroPick } from "@/components/library/LibraryHeroPick";
import type { LibraryCardControls } from "@/components/library/cardControls";
import type { HeroTarget } from "@/lib/libraryHero";
import { subjectKey } from "@/lib/libraryTitle";
import type { LibraryHeroState } from "@/lib/useLibraryHero";
import { ChevronUp } from "lucide-react";
import { motion } from "motion/react";

interface LibraryHeroProps {
  hero: LibraryHeroState;
  active: HeroTarget;
  controls: LibraryCardControls;
  onOpen: (hash: string | null, groupId: number | null) => void;
  onCollapse: () => void;
  tmdbKey?: string;
}

// Remonte sous l'en-tête translucide (h-14) et déborde sous la barre d'outils :
// l'image se fond dans la page au lieu de s'arrêter net. Marges animées avec la
// hauteur, sinon le contenu passerait sous l'en-tête une fois replié.
const OPEN = { height: "auto", opacity: 1, marginTop: -56, marginBottom: -32 };
const CLOSED = { height: 0, opacity: 0, marginTop: 0, marginBottom: 0 };

/** Titre à reprendre (ou dernier ajout) en grand, sur toute la largeur. */
export function LibraryHero({
  hero,
  active,
  controls,
  onOpen,
  onCollapse,
  tmdbKey,
}: LibraryHeroProps) {
  const activeKey = subjectKey(active.subject);
  return (
    <motion.section
      aria-label={active.kind === "resume" ? "Reprendre" : "Ajouté récemment"}
      initial={CLOSED}
      animate={OPEN}
      exit={CLOSED}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden text-white"
    >
      <div className="relative h-[min(68vh,35rem)] min-h-[29rem]">
        <LibraryHeroBackdrop key={activeKey} target={active} tmdbKey={tmdbKey} />
        <div className="relative mx-auto flex h-full max-w-5xl items-end justify-between gap-8 px-6 pb-24 sm:px-8">
          <button
            type="button"
            onClick={onCollapse}
            title="Replier"
            aria-label="Replier"
            className="absolute top-[4.5rem] right-6 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white/80 transition-colors hover:bg-black/60 hover:text-white sm:right-8"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <LibraryHeroInfo
            key={activeKey}
            target={active}
            controls={controls}
            onOpen={onOpen}
            tmdbKey={tmdbKey}
          />
          {hero.targets.length > 1 && (
            <div className="flex w-52 flex-none flex-col gap-2">
              {hero.targets.map((target) => {
                const key = subjectKey(target.subject);
                return (
                  <LibraryHeroPick
                    key={key}
                    target={target}
                    selected={key === activeKey}
                    simple={controls.simple}
                    onSelect={() => hero.select(key)}
                    tmdbKey={tmdbKey}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
