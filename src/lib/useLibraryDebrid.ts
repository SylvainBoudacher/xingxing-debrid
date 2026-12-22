import { loadLibrary, type LibraryEntry } from "@/lib/library";
import { dropEntry, enrichMissing } from "@/lib/libraryActions";
import { toastNetworkError } from "@/lib/networkError";
import { queryClient } from "@/lib/queryClient";
import {
  allDebridKeys,
  deleteMagnet,
  isMagnetReady,
  type MagnetEntry,
} from "@/lib/services/allDebrid";
import { useLibraryMagnetStatus } from "@/lib/useLibraryMagnetStatus";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/** Suivi AllDebrid des titres dont le débridage n'est pas terminé. */
export function useLibraryDebrid(entries: LibraryEntry[], allDebridKey: string | null | undefined) {
  const [cancellingHash, setCancellingHash] = useState<string | null>(null);
  // Poll tant qu'un magnet suivi est actif.
  const statuses = useLibraryMagnetStatus(entries, allDebridKey);

  const magnetFor = useCallback(
    (e: LibraryEntry): MagnetEntry | undefined =>
      !e.enriched && e.magnetId != null ? statuses.get(e.magnetId) : undefined,
    [statuses],
  );

  useEffect(() => {
    void loadLibrary().then((loaded) => enrichMissing(loaded, allDebridKey));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dès qu'un magnet suivi passe à « Prêt », récupère ses fichiers pour
  // enrichir l'entrée sans attendre la prochaine ouverture de la page.
  const enrichTried = useRef(new Set<number>());
  useEffect(() => {
    const ready = entries.filter((e) => {
      const m = magnetFor(e);
      return m && isMagnetReady(m) && !enrichTried.current.has(m.id);
    });
    if (ready.length === 0) return;
    for (const e of ready) enrichTried.current.add(e.magnetId!);
    void enrichMissing(ready, allDebridKey);
  }, [entries, magnetFor, allDebridKey]);

  // Annulation d'un débridage : supprime le magnet côté AllDebrid puis retire
  // l'entrée de la bibliothèque (sans fichiers, elle n'a plus de raison d'être).
  const cancelDebrid = useCallback(
    async function cancelDebrid(entry: LibraryEntry) {
      if (!allDebridKey || entry.magnetId == null) return;
      setCancellingHash(entry.infoHash);
      try {
        await deleteMagnet(allDebridKey, entry.magnetId);
        dropEntry(entry.infoHash);
        queryClient.invalidateQueries({ queryKey: allDebridKeys.magnets() });
        toast.success("Débridage annulé");
      } catch (err) {
        toastNetworkError(err, () => cancelDebrid(entry));
      } finally {
        setCancellingHash(null);
      }
    },
    [allDebridKey],
  );

  return { magnetFor, cancellingHash, cancelDebrid };
}

export type LibraryDebrid = ReturnType<typeof useLibraryDebrid>;
