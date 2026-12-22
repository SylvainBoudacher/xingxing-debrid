import type { LibraryEntry } from "@/lib/library";
import { parseCardKey } from "@/lib/libraryTitle";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useState } from "react";

// Les simples passages de la souris ne changent pas le fond.
const ENTER_MS = 120;
// Le temps de passer d'une jaquette à l'autre sans revenir au fond de départ.
const LEAVE_MS = 500;

interface LibraryAmbienceProps {
  entries: LibraryEntry[];
  /** Jaquette du titre mis en avant, qui teinte la page au repos. */
  posterPath: string | null;
}

function posterOf(entries: LibraryEntry[], key: string): string | null {
  const { hash, groupId } = parseCardKey(key);
  const entry = entries.find((e) =>
    hash !== null ? e.infoHash === hash : e.tmdb?.mediaType === "tv" && e.tmdb.id === groupId,
  );
  return entry?.tmdb?.posterPath ?? null;
}

/** Fond de la page aux couleurs du titre survolé, sinon du titre mis en avant. */
export function LibraryAmbience({ entries, posterPath }: LibraryAmbienceProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const resolve = useEffectEvent((key: string) => posterOf(entries, key));

  // Écoute sur le document et état local : survoler une carte ne re-rend que
  // ce fond, pas la bibliothèque.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let current: string | null = null;
    const onOver = (e: PointerEvent) => {
      const key =
        (e.target as Element).closest<HTMLElement>("[data-title-key]")?.dataset.titleKey ?? null;
      if (key === current) return;
      current = key;
      clearTimeout(timer);
      timer = setTimeout(() => setHovered(key && resolve(key)), key ? ENTER_MS : LEAVE_MS);
    };
    document.addEventListener("pointerover", onOver);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);

  const path = hovered ?? posterPath;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <AnimatePresence initial={false}>
        {path && (
          <motion.div
            key={path}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            className="absolute inset-0"
          >
            {/* Floutée en tout petit puis agrandie : un flou plein écran coûte
            trop cher à WebKit pendant le fondu. */}
            <img
              src={`https://image.tmdb.org/t/p/w92${path}`}
              alt=""
              className="absolute -top-[10%] -left-[10%] h-[15%] w-[15%] origin-top-left scale-[8] object-cover opacity-40 blur-[8px] saturate-200 dark:opacity-60"
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-[#f4f6fc]/35 to-[#f4f6fc]/80 dark:from-black/30 dark:to-black/65" />
    </div>
  );
}
