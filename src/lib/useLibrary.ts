import { useSyncExternalStore } from "react";
import { getCachedLibrary, subscribeLibrary, type LibraryEntry } from "@/lib/library";

const EMPTY: LibraryEntry[] = [];

export function useLibrary(): LibraryEntry[] {
  return useSyncExternalStore(subscribeLibrary, getCachedLibrary) ?? EMPTY;
}
