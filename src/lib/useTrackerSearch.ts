import { networkErrorMessage, toastNetworkError } from "@/lib/networkError";
import { EMPTY_NYAA_DEFAULTS, loadNyaaDefaults, type NyaaDefaults } from "@/lib/nyaaDefaults";
import { buildNyaaQuery } from "@/lib/nyaaFilters";
import { queryClient } from "@/lib/queryClient";
import { mapNyaaResults, mapTorrents, type SearchResult } from "@/lib/search";
import type { SearchMode } from "@/lib/searchModes";
import { API_SORT, type SortDir, type SortKey } from "@/lib/searchSort";
import { c411Keys, searchTorrents, type C411SearchResponse } from "@/lib/services/c411";
import { nyaaKeys, searchNyaa } from "@/lib/services/nyaa";
import { useEffect, useRef, useState } from "react";

export type Tracker = "c411" | "nyaa";

const PER_PAGE = 10;
const STALE_MS = 60_000;

// Enchaînement des animations de la page : le titre sort avant l'arrivée des
// résultats, puis les résultats sortent avant le retour de la barre au centre.
type SearchPhase = "idle" | "title-exiting" | "active" | "results-exiting" | "bar-returning";

interface UseTrackerSearchOptions {
  query: string;
  mode: SearchMode;
  getC411Key: () => string;
  /** Recherche à lancer au montage (depuis la fiche Découverte) */
  initialSearch?: { query: string; source: Tracker } | null;
  onInitialSearchConsumed?: () => void;
  /** Nouvelle recherche lancée : remet à zéro les filtres de résultats */
  onNewSearch: () => void;
  onPageChanged: () => void;
}

/** Recherche brute sur C411 ou Nyaa : résultats, tri, pagination et phases. */
export function useTrackerSearch({
  query,
  mode,
  getC411Key,
  initialSearch,
  onInitialSearchConsumed,
  onNewSearch,
  onPageChanged,
}: UseTrackerSearchOptions) {
  const [tracker, setTracker] = useState<Tracker>("c411");
  const [nyaaFilters, setNyaaFilters] = useState<NyaaDefaults>(EMPTY_NYAA_DEFAULTS);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("pertinence");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchKey, setSearchKey] = useState(0);
  const [phase, setPhase] = useState<SearchPhase>("idle");
  const searchedQueryRef = useRef("");

  // Numéro de la dernière recherche lancée : une réponse plus ancienne arrivée
  // en retard est ignorée au lieu d'écraser les résultats courants.
  const searchSeq = useRef(0);

  function fetchC411Page(pageNum: number, sort: SortKey, dir: SortDir) {
    const params = {
      name: searchedQueryRef.current,
      page: pageNum,
      perPage: PER_PAGE,
      sortBy: API_SORT[sort],
      sortOrder: dir,
    };
    return queryClient.fetchQuery({
      queryKey: c411Keys.search(params),
      queryFn: () => searchTorrents(params, getC411Key()),
      staleTime: STALE_MS,
    });
  }

  function showC411Results(json: C411SearchResponse) {
    setResults(mapTorrents(json.data));
    setTotal(json.meta.total);
    setTotalPages(json.meta.totalPages);
  }

  async function fetchNyaaResults(seq: number, rawQuery: string = query) {
    const { team, quality, codec, language } = nyaaFilters;
    searchedQueryRef.current = buildNyaaQuery(rawQuery.trim(), team, quality, codec, language);
    const nyaa = await queryClient.fetchQuery({
      queryKey: nyaaKeys.search({ query: searchedQueryRef.current }),
      queryFn: () => searchNyaa({ query: searchedQueryRef.current }),
      staleTime: STALE_MS,
    });
    if (seq !== searchSeq.current) return;
    const mapped = mapNyaaResults(nyaa);
    setResults(mapped);
    setTotal(mapped.length);
    setTotalPages(1);
  }

  // Préremplit la barre de pré-request avec les valeurs par défaut (paramètres).
  useEffect(() => {
    void loadNyaaDefaults().then(setNyaaFilters);
  }, []);

  // Relance la recherche nyaa quand un filtre de pré-request change (debounce).
  useEffect(() => {
    if (mode !== "nyaa" || tracker !== "nyaa" || phase !== "active") return;
    const t = setTimeout(() => {
      const seq = ++searchSeq.current;
      setLoading(true);
      setError(null);
      setSearchKey((k) => k + 1);
      fetchNyaaResults(seq)
        .catch((err) => {
          if (seq === searchSeq.current) setError(networkErrorMessage(err));
        })
        .finally(() => {
          if (seq === searchSeq.current) setLoading(false);
        });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nyaaFilters.team, nyaaFilters.quality, nyaaFilters.codec, nyaaFilters.language]);

  async function search(target: Tracker, queryOverride?: string) {
    const q = (queryOverride ?? query).trim();
    if (!q) return;
    const seq = ++searchSeq.current;

    setPhase((prev) => (prev === "idle" ? "title-exiting" : "active"));
    setLoading(true);
    setError(null);
    setTracker(target);
    setSearchKey((k) => k + 1);
    setSortBy("pertinence");
    setSortDir("desc");
    setPage(1);
    onNewSearch();

    try {
      if (target === "nyaa") {
        await fetchNyaaResults(seq, q);
      } else {
        searchedQueryRef.current = q;
        const json = await fetchC411Page(1, "pertinence", "desc");
        if (seq === searchSeq.current) showC411Results(json);
      }
    } catch (err) {
      if (seq === searchSeq.current) setError(networkErrorMessage(err));
    } finally {
      if (seq === searchSeq.current) setLoading(false);
    }
  }

  // Arrivée depuis la fiche Découverte ("Aucune version") : on lance directement
  // la recherche brute sur le tracker choisi, requête déjà préremplie au montage.
  useEffect(() => {
    if (!initialSearch) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void search(initialSearch.source, initialSearch.query);
    onInitialSearchConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function goToPage(pageNum: number, sort: SortKey = sortBy, dir: SortDir = sortDir) {
    if (loading) return;
    const seq = ++searchSeq.current;
    setLoading(true);
    try {
      const json = await fetchC411Page(pageNum, sort, dir);
      if (seq !== searchSeq.current) return;
      showC411Results(json);
      setPage(pageNum);
      onPageChanged();
    } catch (err) {
      if (seq === searchSeq.current) toastNetworkError(err, () => goToPage(pageNum, sort, dir));
    } finally {
      if (seq === searchSeq.current) setLoading(false);
    }
  }

  function changeSort(key: SortKey) {
    setSortBy(key);
    void goToPage(1, key, sortDir);
  }

  function changeSortDir(dir: SortDir) {
    setSortDir(dir);
    void goToPage(1, sortBy, dir);
  }

  function clear() {
    const hasResults = results !== null && results.length > 0;
    setError(null);
    setResults(null);
    setPhase((prev) => {
      if (prev !== "active") return "idle";
      return hasResults ? "results-exiting" : "bar-returning";
    });
  }

  /** Fin d'une animation : passe à la phase suivante si `from` est en cours. */
  function advancePhase(from: SearchPhase, to: SearchPhase) {
    if (phase === from) setPhase(to);
  }

  return {
    tracker,
    nyaaFilters,
    setNyaaFilters,
    results,
    total,
    sortBy,
    sortDir,
    page,
    totalPages,
    loading,
    error,
    searchKey,
    phase,
    search,
    goToPage,
    changeSort,
    changeSortDir,
    clear,
    advancePhase,
  };
}
