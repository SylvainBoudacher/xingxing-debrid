import { getApiKey } from "@/lib/apiKeys";
import { useEffect, useRef, useState } from "react";

interface InitialKeys {
  c411?: string | null;
  allDebrid?: string | null;
  tmdb?: string | null;
}

/**
 * Clés API de la page d'accueil : celles injectées par useAppInit, sinon
 * relues dans le trousseau au montage.
 */
export function useSearchKeys(initial: InitialKeys) {
  const [tmdbKey, setTmdbKey] = useState<string | null | undefined>(initial.tmdb);
  const c411KeyRef = useRef(initial.c411 ?? "");
  const allDebridKeyRef = useRef(initial.allDebrid ?? "");

  useEffect(() => {
    if (initial.tmdb === undefined) {
      getApiKey("tmdb_api_key").then((v) => setTmdbKey(v || null));
    }
    if (initial.c411 || initial.allDebrid) return;
    void Promise.all([getApiKey("c411_api_key"), getApiKey("alldebrid_api_key")]).then(
      ([c411, allDebrid]) => {
        if (c411) c411KeyRef.current = c411;
        if (allDebrid) allDebridKeyRef.current = allDebrid;
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { tmdbKey, c411KeyRef, allDebridKeyRef };
}
