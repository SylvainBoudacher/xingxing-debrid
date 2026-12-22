import { ResultFilterBar } from "@/components/search/ResultFilterBar";
import { ResultPagination } from "@/components/search/ResultPagination";
import { ResultRow, type ResultRowActions } from "@/components/search/ResultRow";
import type { ResultSortProps } from "@/components/search/ResultSortMenu";
import type { FacetCounts, ParsedResult } from "@/lib/searchFacets";
import type { ResultFilters } from "@/lib/useResultFilters";
import { AnimatePresence, motion } from "motion/react";

interface SearchResultsProps {
  /** Résultats de la page après filtrage */
  displayed: ParsedResult[];
  total: number | null;
  facets: FacetCounts;
  filters: ResultFilters;
  sort: ResultSortProps;
  showFilters: boolean;
  simple: boolean;
  showTeam: boolean;
  actions: ResultRowActions;
  page: number;
  totalPages: number;
  loading: boolean;
  onPageChange: (page: number) => void;
}

/**
 * Bloc de résultats. Tout passe par les props, jamais par un hook : pendant
 * l'animation de sortie, AnimatePresence garde les dernières props reçues et
 * les lignes restent affichées alors que la recherche est déjà effacée.
 */
export function SearchResults({
  displayed,
  total,
  facets,
  filters,
  sort,
  showFilters,
  simple,
  showTeam,
  actions,
  page,
  totalPages,
  loading,
  onPageChange,
}: SearchResultsProps) {
  return (
    <motion.div
      className="w-full max-w-2xl px-6 space-y-2 pb-6"
      initial="hidden"
      animate="visible"
      exit={{
        opacity: 0,
        y: 14,
        transition: { duration: 0.2, ease: "easeIn" },
      }}
    >
      {showFilters && <ResultFilterBar facets={facets} filters={filters} sort={sort} />}
      {displayed.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-zinc-500 py-4"
        >
          Aucun résultat avec ces filtres.
        </motion.p>
      )}
      <AnimatePresence mode="popLayout">
        {displayed.map((item, i) => (
          <ResultRow
            key={item.result.guid || `${item.result.title}-${item.result.size}`}
            item={item}
            index={i}
            simple={simple}
            showTeam={showTeam}
            actions={actions}
          />
        ))}
      </AnimatePresence>
      <ResultPagination
        page={page}
        totalPages={totalPages}
        loading={loading}
        onChange={onPageChange}
      />
      {total !== null && (
        <p className="text-center text-xs text-zinc-400 dark:text-zinc-600 pt-1">
          {total} résultat{total > 1 ? "s" : ""}
        </p>
      )}
    </motion.div>
  );
}
