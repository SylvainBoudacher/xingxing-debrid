import { getCachedLikes, getLikes, likeKey, subscribeLikes, type LikedItem } from "@/lib/likes";
import { useEffect, useMemo, useSyncExternalStore } from "react";

const EMPTY: LikedItem[] = [];

// Favoris partagés par la découverte, le radar et la bibliothèque : liste et
// index par clé `mediaType-id`.
export function useLikes() {
  const likes = useSyncExternalStore(subscribeLikes, getCachedLikes) ?? EMPTY;

  useEffect(() => {
    void getLikes();
  }, []);

  const likedKeys = useMemo(() => new Set(likes.map(likeKey)), [likes]);

  return { likes, likedKeys };
}
