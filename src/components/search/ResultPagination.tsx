import { pageNumbers } from "@/lib/search";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

interface ResultPaginationProps {
  page: number;
  totalPages: number;
  loading: boolean;
  onChange: (page: number) => void;
}

export function ResultPagination({ page, totalPages, loading, onChange }: ResultPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <motion.div layout className="flex items-center justify-center gap-1.5 pt-3">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1 || loading}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-zinc-800/80 ring-1 ring-black/10 dark:ring-white/10 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pageNumbers(page, totalPages).map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} className="px-1 text-sm text-zinc-400 dark:text-zinc-600">
            ...
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            disabled={loading || p === page}
            className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-sm ring-1 transition-colors ${
              p === page
                ? "bg-indigo-600 text-white ring-indigo-500"
                : "bg-white/90 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 ring-black/10 dark:ring-white/10 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white disabled:opacity-40"
            }`}
          >
            {p}
          </button>
        ),
      )}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages || loading}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-zinc-800/80 ring-1 ring-black/10 dark:ring-white/10 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
