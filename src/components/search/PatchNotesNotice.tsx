import { LATEST_VERSION } from "@/lib/version";
import { Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface PatchNotesNoticeProps {
  visible: boolean;
  onRead: () => void;
  onDismiss: () => void;
}

export function PatchNotesNotice({ visible, onRead, onDismiss }: PatchNotesNoticeProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{
            duration: 0.25,
            ease: [0.22, 1, 0.36, 1],
            delay: 0.4,
          }}
          className="absolute top-4 left-4 z-10 flex items-start gap-3 rounded-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl ring-1 ring-black/10 dark:ring-white/10 pl-3 pr-1.5 py-2 shadow-xl"
        >
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 ring-1 ring-indigo-500/25">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          </span>
          <div>
            <p className="text-xs font-semibold text-zinc-900 dark:text-white">
              Nouvelle version V{LATEST_VERSION}
            </p>
            <button
              onClick={onRead}
              className="text-[11px] font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
            >
              Lire le patch note
            </button>
          </div>
          <button
            onClick={onDismiss}
            className="flex h-5 w-5 items-center justify-center rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
