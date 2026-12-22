import { FacetChip } from "@/components/search/FacetChip";
import { ResultSortMenu, type ResultSortProps } from "@/components/search/ResultSortMenu";
import { CATEGORY_FILTERS } from "@/lib/searchCategories";
import { QUALITY_ORDER, type FacetCounts } from "@/lib/searchFacets";
import type { ResultFilters } from "@/lib/useResultFilters";

interface ResultFilterBarProps {
  facets: FacetCounts;
  filters: ResultFilters;
  sort: ResultSortProps;
}

export function ResultFilterBar({ facets, filters, sort }: ResultFilterBarProps) {
  const { qualities, codecs } = facets;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 pb-1">
        {CATEGORY_FILTERS.map(({ key, label, icon: Icon, color }) => {
          const count = facets.groups.get(key);
          if (!count) return null;
          const active = filters.values.categories.includes(key);
          return (
            <button
              key={key}
              onClick={() => filters.toggleCategory(key)}
              className={`flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium ring-1 transition-colors ${
                active
                  ? "bg-indigo-600 text-white ring-indigo-500"
                  : "bg-white/90 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 ring-black/10 dark:ring-white/10 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-white" : color}`} />
              {label}
              <span className={active ? "text-indigo-200" : "text-zinc-400 dark:text-zinc-600"}>
                {count}
              </span>
            </button>
          );
        })}
        <ResultSortMenu {...sort} />
      </div>
      {(qualities.size > 0 || codecs.size > 0) && (
        <div className="flex flex-wrap items-center gap-2 pb-1">
          {QUALITY_ORDER.filter((q) => qualities.has(q)).map((q) => (
            <FacetChip
              key={q}
              label={q}
              count={qualities.get(q) ?? 0}
              active={filters.values.qualities.includes(q)}
              onToggle={() => filters.toggleQuality(q)}
            />
          ))}
          {qualities.size > 0 && codecs.size > 0 && (
            <div className="h-4 w-px bg-black/10 dark:bg-white/10" />
          )}
          {[...codecs.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([codec, count]) => (
              <FacetChip
                key={codec}
                label={codec}
                count={count}
                active={filters.values.codecs.includes(codec)}
                onToggle={() => filters.toggleCodec(codec)}
              />
            ))}
        </div>
      )}
    </>
  );
}
