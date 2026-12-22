import { MangaSearchSuggestions } from "@/components/MangaSearchSuggestions";
import { SearchSuggestions } from "@/components/SearchSuggestions";
import { SearchModeMenu } from "@/components/search/SearchModeMenu";
import { MODE_BAR_ACCENT, type SearchMode } from "@/lib/searchModes";
import type { SearchSuggestionsState } from "@/lib/useSearchSuggestions";
import { ArrowUp, Loader2, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode, RefObject } from "react";

interface SearchBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  query: string;
  mode: SearchMode;
  loading: boolean;
  hasResults: boolean;
  suggestions: SearchSuggestionsState;
  ownedKeys: Set<string>;
  ownedMangaIds: Set<string>;
  onQueryChange: (query: string) => void;
  onSelectMode: (mode: SearchMode) => void;
  onFocusChange: (focused: boolean) => void;
  onSubmit: () => void;
  onClear: () => void;
  /** Contenu sous la barre. Reste dans le formulaire pour en garder le focus. */
  children: ReactNode;
}

export function SearchBar({
  inputRef,
  query,
  mode,
  loading,
  hasResults,
  suggestions,
  ownedKeys,
  ownedMangaIds,
  onQueryChange,
  onSelectMode,
  onFocusChange,
  onSubmit,
  onClear,
  children,
}: SearchBarProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      onFocus={() => onFocusChange(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) onFocusChange(false);
      }}
      className="relative w-full max-w-2xl px-6"
    >
      <div
        className={`relative overflow-hidden border bg-white/90 dark:bg-zinc-800/80 transition-[border-radius,border-color,box-shadow] duration-300 ease-out ${
          MODE_BAR_ACCENT[mode]
        } ${suggestions.showTitles || suggestions.showMangas ? "rounded-[28px]" : "rounded-[34px]"}`}
      >
        <div className="relative flex items-center gap-2 px-6 py-4">
          {loading || suggestions.loading ? (
            <Loader2 className="h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400 animate-spin" />
          ) : (
            <Search className="h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
              suggestions.highlight(-1);
            }}
            onKeyDown={suggestions.handleKeyDown}
            placeholder={
              mode === "manga" ? "Rechercher un manga..." : "Rechercher un film, une série..."
            }
            className="flex-1 min-w-0 bg-transparent text-zinc-900 dark:text-white placeholder:text-zinc-500 outline-none text-lg"
          />
          <AnimatePresence>
            {query.trim() && (
              <motion.button
                key="submit-btn"
                initial={{ opacity: 0, scale: 0.7, width: 0 }}
                animate={{ opacity: 1, scale: 1, width: 36 }}
                exit={{ opacity: 0, scale: 0.7, width: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.15 }}
                type="submit"
                className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 transition-colors"
              >
                <ArrowUp className="h-4 w-4 text-white" />
              </motion.button>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {(query.trim() || hasResults) && (
              <motion.button
                key="clear-btn"
                initial={{ opacity: 0, scale: 0.7, width: 0 }}
                animate={{ opacity: 1, scale: 1, width: 36 }}
                exit={{ opacity: 0, scale: 0.7, width: 0 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.15 }}
                type="button"
                onClick={onClear}
                className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200/90 dark:bg-zinc-700/80 hover:bg-zinc-300 dark:hover:bg-zinc-600/80 transition-colors"
              >
                <X className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
              </motion.button>
            )}
          </AnimatePresence>
          <div className="h-6 w-px shrink-0 bg-black/10 dark:bg-white/10" />
          <SearchModeMenu mode={mode} onSelect={onSelectMode} />
        </div>
        <AnimatePresence>
          {suggestions.showTitles && (
            <SearchSuggestions
              suggestions={suggestions.titles}
              ownedKeys={ownedKeys}
              highlightedIndex={suggestions.highlightedIndex}
              onSelect={suggestions.selectTitle}
              onHover={suggestions.highlight}
            />
          )}
          {suggestions.showMangas && (
            <MangaSearchSuggestions
              suggestions={suggestions.mangas}
              ownedIds={ownedMangaIds}
              highlightedIndex={suggestions.highlightedIndex}
              onSelect={suggestions.selectManga}
              onHover={suggestions.highlight}
            />
          )}
        </AnimatePresence>
      </div>
      <div className="absolute left-0 right-0 top-full mt-3 px-6 flex flex-col items-center gap-3">
        {children}
      </div>
    </form>
  );
}
