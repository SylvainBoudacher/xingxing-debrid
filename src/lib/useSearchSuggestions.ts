import type { MangaItem } from "@/lib/mangaItem";
import type { SearchMode } from "@/lib/searchModes";
import type { TmdbItem } from "@/lib/tmdbItem";
import { useMangaSuggestions } from "@/lib/useMangaSuggestions";
import { useTmdbSuggestions } from "@/lib/useTmdbSuggestions";
import { useState, type KeyboardEvent } from "react";

interface UseSearchSuggestionsOptions {
  query: string;
  mode: SearchMode;
  focused: boolean;
  tmdbKey: string | null | undefined;
  /** Retire le focus de la barre, ce qui ferme le panneau */
  onClose: () => void;
  onSelectTitle: (item: TmdbItem) => void;
  onSelectManga: (item: MangaItem) => void;
}

/**
 * Auto-complete de la barre de recherche : TMDB en mode Films & Séries,
 * MangaDex en mode Mangas, avec navigation au clavier.
 */
export function useSearchSuggestions({
  query,
  mode,
  focused,
  tmdbKey,
  onClose,
  onSelectTitle,
  onSelectManga,
}: UseSearchSuggestionsOptions) {
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const titles = useTmdbSuggestions(query, mode === "discover" && focused, tmdbKey);
  const mangas = useMangaSuggestions(query, mode === "manga" && focused);

  // On n'ouvre le panneau qu'une fois les suggestions chargées : le bloc se
  // déplie d'un coup avec son contenu complet, sans passer par un spinner qui
  // ferait sauter la hauteur. Le retour de chargement se fait via l'icône.
  const showTitles =
    mode === "discover" && focused && query.trim().length >= 4 && titles.suggestions.length > 0;
  const showMangas =
    mode === "manga" && focused && query.trim().length >= 3 && mangas.suggestions.length > 0;

  function close() {
    setHighlightedIndex(-1);
    onClose();
  }

  function selectTitle(item: TmdbItem) {
    close();
    onSelectTitle(item);
  }

  function selectManga(item: MangaItem) {
    close();
    onSelectManga(item);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const count = showTitles
      ? titles.suggestions.length
      : showMangas
        ? mangas.suggestions.length
        : 0;
    if (count === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((h) => (h + 1) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((h) => (h <= 0 ? count - 1 : h - 1));
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      // Entrée sur une suggestion surlignée = clic. Sinon : submit libre normal.
      e.preventDefault();
      if (showTitles) selectTitle(titles.suggestions[highlightedIndex]);
      else selectManga(mangas.suggestions[highlightedIndex]);
    } else if (e.key === "Escape") {
      close();
    }
  }

  return {
    titles: titles.suggestions,
    mangas: mangas.suggestions,
    loading: titles.loading || mangas.loading,
    showTitles,
    showMangas,
    highlightedIndex,
    highlight: setHighlightedIndex,
    selectTitle,
    selectManga,
    handleKeyDown,
  };
}

export type SearchSuggestionsState = ReturnType<typeof useSearchSuggestions>;
