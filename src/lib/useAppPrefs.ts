import { useSyncExternalStore } from "react";
import { getAppPrefs, subscribeAppPrefs, type AppPrefs } from "@/lib/appPrefs";

export function useAppPrefs(): AppPrefs {
  return useSyncExternalStore(subscribeAppPrefs, getAppPrefs);
}
