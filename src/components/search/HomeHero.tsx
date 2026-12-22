import type { Page } from "@/components/AppMenu";
import { BookOpen, ChevronRight, Compass, Library } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const titleWords = "Que voulez-vous télécharger ?".split(" ");

const titleContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const titleWordVariants = {
  hidden: { y: "110%", opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
};

interface HomeHeroProps {
  visible: boolean;
  onNavigate: (page: Page) => void;
  onExited: () => void;
}

/** Raccourcis et titre au-dessus de la barre, tant qu'aucune recherche n'est lancée. */
export function HomeHero({ visible, onNavigate, onExited }: HomeHeroProps) {
  return (
    <AnimatePresence onExitComplete={onExited}>
      {visible && (
        <motion.div
          key="discover-cta"
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: 0.5,
              delay: 0.45,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          exit={{
            opacity: 0,
            y: 20,
            transition: { duration: 0.18, ease: "easeIn" },
          }}
          className="absolute bottom-full mb-28 flex w-full justify-center gap-3"
        >
          <div className="relative">
            <span aria-hidden className="discover-halo absolute -inset-1 rounded-full blur-[6px]" />
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate("discover")}
              className="group relative z-10 flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-[length:200%_100%] animate-[shimmer_4s_linear_infinite] px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 shadow-[0_0_30px_rgba(99,102,241,0.45)] hover:shadow-[0_0_50px_rgba(124,58,237,0.65)] cursor-pointer transition-shadow"
            >
              <Compass className="h-4 w-4" />
              Découvrir
              <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </motion.button>
          </div>
          <div className="relative">
            <span
              aria-hidden
              className="absolute -inset-1 rounded-full bg-gradient-to-r from-fuchsia-500/50 to-rose-500/50 blur-[8px]"
            />
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate("manga")}
              className="group relative z-10 flex items-center gap-2 rounded-full bg-zinc-900/90 dark:bg-zinc-900/90 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-fuchsia-400/30 shadow-[0_0_20px_rgba(217,70,239,0.25)] hover:ring-fuchsia-300/50 hover:shadow-[0_0_32px_rgba(217,70,239,0.4)] cursor-pointer transition-all"
            >
              <BookOpen className="h-4 w-4 text-fuchsia-400 transition-colors group-hover:text-fuchsia-300" />
              Manga
              <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </motion.button>
          </div>
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate("library")}
            className="group relative z-10 flex items-center gap-2 rounded-full bg-white/90 dark:bg-zinc-800/80 px-5 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200 ring-1 ring-black/10 dark:ring-white/10 shadow-sm hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white cursor-pointer transition-colors"
          >
            <Library className="h-4 w-4" />
            Ma bibliothèque
            <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.button>
        </motion.div>
      )}
      {visible && (
        <motion.h1
          key="title"
          variants={titleContainerVariants}
          initial="hidden"
          animate="visible"
          exit={{
            opacity: 0,
            y: 20,
            transition: { duration: 0.18, ease: "easeIn" },
          }}
          className="absolute bottom-full mb-10 flex flex-wrap justify-center gap-x-[0.3em] text-4xl font-light tracking-tight text-zinc-900 dark:text-white overflow-hidden w-full"
        >
          {titleWords.map((word, i) => (
            <span key={i} className="overflow-hidden inline-block">
              <motion.span variants={titleWordVariants} className="inline-block">
                {word}
              </motion.span>
            </span>
          ))}
        </motion.h1>
      )}
    </AnimatePresence>
  );
}
