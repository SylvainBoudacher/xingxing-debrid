import { ResultAction } from "@/components/search/ResultAction";
import { ResultBadges } from "@/components/search/ResultBadges";
import { formatSize } from "@/lib/debrid";
import type { MangaRelease } from "@/lib/mangaReleases";
import { cbzReleaseFromResult } from "@/lib/mangaSearchResult";
import type { SearchResult } from "@/lib/search";
import { getCategoryIcon, isVideoCategory } from "@/lib/searchCategories";
import type { ParsedResult } from "@/lib/searchFacets";
import { BookMarked, BookmarkPlus, Download } from "lucide-react";
import { motion } from "motion/react";
import type { Ref } from "react";

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      delay: Math.min(i * 0.03, 0.3),
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

export interface ResultRowActions {
  sendingIndex: number | null;
  libraryIndex: number | null;
  /** infoHash de la release manga en cours d'ajout */
  addingHash: string | null;
  onSend: (result: SearchResult, index: number, addToLibrary?: boolean) => void;
  onLinkManga: (release: MangaRelease) => void;
}

interface ResultRowProps {
  /** Requis par AnimatePresence en mode popLayout */
  ref?: Ref<HTMLDivElement>;
  item: ParsedResult;
  index: number;
  /** Titre nettoyé et badges, au lieu du nom brut de la release */
  simple: boolean;
  showTeam: boolean;
  actions: ResultRowActions;
}

export function ResultRow({ ref, item, index, simple, showTeam, actions }: ResultRowProps) {
  const { result, parsed } = item;
  const { sendingIndex, libraryIndex, addingHash, onSend, onLinkManga } = actions;
  const { icon: Icon, color } = getCategoryIcon(result.category);
  const cbz = cbzReleaseFromResult(result);
  const sendDisabled = sendingIndex !== null || libraryIndex !== null;

  return (
    <motion.div
      ref={ref}
      layout
      custom={index}
      variants={itemVariants}
      exit={{
        opacity: 0,
        scale: 0.96,
        transition: { duration: 0.15, ease: "easeIn" },
      }}
      className="flex items-center gap-4 rounded-lg bg-white/80 dark:bg-zinc-800/60 ring-1 ring-black/8 dark:ring-white/8 px-4 py-3 transition-colors duration-150 hover:bg-white dark:hover:bg-zinc-700/60 hover:ring-black/15 dark:hover:ring-white/15"
    >
      <Icon className={`h-5 w-5 shrink-0 ${color}`} />
      <div className="min-w-0 flex-1">
        {simple && <ResultBadges parsed={parsed} showTeam={showTeam} />}
        <p className="text-sm text-zinc-900 dark:text-white font-medium leading-snug line-clamp-2">
          {simple ? parsed.title : result.title}
        </p>
        <div className="mt-1 flex items-center gap-4 text-xs text-zinc-500">
          <span>{formatSize(result.size)}</span>
          <span className="text-green-500">{result.seeders} Seeders</span>
          <span className="text-red-500">{result.leechers} Leechers</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {cbz && (
          <ResultAction
            icon={BookMarked}
            label="Ajouter à ma bibliothèque manga"
            tone="neutral"
            spinnerClass="text-rose-600 dark:text-rose-300"
            busy={addingHash === cbz.infoHash}
            disabled={addingHash !== null}
            onClick={() => onLinkManga(cbz)}
          />
        )}
        {isVideoCategory(result.category) && (
          <ResultAction
            icon={BookmarkPlus}
            label="Ajouter à la bibliothèque"
            tone="neutral"
            spinnerClass="text-indigo-600 dark:text-indigo-300"
            busy={libraryIndex === index}
            disabled={sendDisabled}
            onClick={() => onSend(result, index, true)}
          />
        )}
        <ResultAction
          icon={Download}
          label="Télécharger"
          tone="primary"
          spinnerClass="text-white"
          busy={sendingIndex === index}
          disabled={sendDisabled}
          onClick={() => onSend(result, index)}
        />
      </div>
    </motion.div>
  );
}
