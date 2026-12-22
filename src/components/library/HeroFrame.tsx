import { ChevronUp } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface HeroFrameProps {
  label: string;
  /** Image de fond, assombrie sous les textes et fondue vers la page. */
  backdrop: ReactNode;
  children: ReactNode;
  /** Vignettes des autres titres, à droite. */
  picks: ReactNode;
  onCollapse: () => void;
}

// Remonte sous l'en-tête translucide (h-14) et déborde sous la barre d'outils :
// l'image se fond dans la page au lieu de s'arrêter net. Marges animées avec la
// hauteur, sinon le contenu passerait sous l'en-tête une fois replié.
const OPEN = { height: "auto", opacity: 1, marginTop: -56, marginBottom: -32 };
const CLOSED = { height: 0, opacity: 0, marginTop: 0, marginBottom: 0 };

/** Cadre du grand visuel de la bibliothèque, commun aux deux onglets. */
export function HeroFrame({ label, backdrop, children, picks, onCollapse }: HeroFrameProps) {
  return (
    <motion.section
      aria-label={label}
      initial={CLOSED}
      animate={OPEN}
      exit={CLOSED}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden text-white"
    >
      <div className="relative h-[min(68vh,35rem)] min-h-[29rem]">
        <div className="absolute inset-0 overflow-hidden bg-[#0a0e1c] [mask-image:linear-gradient(to_top,transparent,black_7rem)]">
          {backdrop}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,5,14,0.88),rgba(3,5,14,0.5)_40%,rgba(3,5,14,0.12)_62%,rgba(3,5,14,0.62)_84%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#03050e]/75 to-transparent to-55%" />
        </div>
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
          {children}
          {picks && <div className="flex w-52 flex-none flex-col gap-2">{picks}</div>}
        </div>
      </div>
    </motion.section>
  );
}
