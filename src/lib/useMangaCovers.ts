import { loadMangaCovers } from "@/lib/mangaCoversCache";
import type { MangaEntry, MangaVolume } from "@/lib/mangaLibrary";
import { coverUrl, mangadexKeys } from "@/lib/services/mangadex";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const EMPTY = new Map<number, string>();

/** Covers MangaDex par numero de tome. Vide tant qu'elles n'ont pas repondu. */
export function useMangaCovers(mangaId: string): Map<number, string> {
  const queryClient = useQueryClient();
  const queryKey = mangadexKeys.covers(mangaId);
  const { data } = useQuery({
    queryKey,
    // Le cache disque gere lui-meme le rafraichissement.
    staleTime: Infinity,
    queryFn: () => loadMangaCovers(mangaId, (map) => queryClient.setQueryData(queryKey, map)),
  });
  return data ?? EMPTY;
}

/** Couverture d'un tome, ou celle de l'oeuvre quand MangaDex ne l'a pas. */
export function useVolumeCover(
  { mangaId, meta }: MangaEntry,
  volume: MangaVolume | null,
  size: 256 | 512,
): string | null {
  const covers = useMangaCovers(mangaId);
  const own = volume?.number != null ? covers.get(volume.number) : undefined;
  const file = own ?? meta.coverFileName;
  return file ? coverUrl(mangaId, file, size) : null;
}
