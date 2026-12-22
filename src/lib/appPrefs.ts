import type { ViewMode, ViewModePref, ViewPage } from "@/lib/viewMode";
import { LazyStore } from "@tauri-apps/plugin-store";

export interface AppPrefs {
  /** Affichage des noms de release, sauf exception par page */
  defaultViewMode: ViewMode;
  searchViewMode: ViewModePref;
  magnetsViewMode: ViewModePref;
  libraryViewMode: ViewModePref;
  /** Dernière version de patch notes vue, pour la notification de l'accueil */
  patchnotesSeen: string | null;
  /** Masquer les fichiers .nfo dans la liste des fichiers */
  hideNfoFiles: boolean;
  /** Ne pas inclure les .nfo dans le téléchargement global */
  skipNfoDownload: boolean;
  /** Demander confirmation avant de supprimer un magnet */
  confirmDelete: boolean;
  /** Marquer comme vu au lancement dans VLC */
  autoWatchOnPlay: boolean;
  /** Décor d'hiver de la piscine pendant la saison de Noël */
  christmasDecor: boolean;
}

const DEFAULTS: AppPrefs = {
  defaultViewMode: "simple",
  searchViewMode: "default",
  magnetsViewMode: "default",
  libraryViewMode: "default",
  patchnotesSeen: null,
  hideNfoFiles: true,
  skipNfoDownload: true,
  confirmDelete: true,
  autoWatchOnPlay: true,
  christmasDecor: true,
};

const KEYS: Record<keyof AppPrefs, string> = {
  defaultViewMode: "default_view_mode",
  searchViewMode: "search_view_mode",
  magnetsViewMode: "view_mode",
  libraryViewMode: "library_view_mode",
  patchnotesSeen: "patchnotes_seen",
  hideNfoFiles: "hide_nfo_files",
  skipNfoDownload: "skip_nfo_download",
  confirmDelete: "confirm_delete",
  autoWatchOnPlay: "auto_watch_on_play",
  christmasDecor: "christmas_decor",
};

const store = new LazyStore("settings.json", { defaults: {}, autoSave: false });

// Source de vérité des préférences, lue une fois pendant le splash. Les pages
// et les réglages s'y abonnent via useAppPrefs : un changement s'applique tout
// de suite, sans redémarrage.
let prefs: AppPrefs = DEFAULTS;
const listeners = new Set<() => void>();

function update(patch: Partial<AppPrefs>): void {
  prefs = { ...prefs, ...patch };
  listeners.forEach((l) => l());
}

export function getAppPrefs(): AppPrefs {
  return prefs;
}

export function subscribeAppPrefs(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export async function loadAppPrefs(): Promise<void> {
  const stored = await Promise.all(
    Object.entries(KEYS).map(async ([name, key]) => [name, await store.get(key)] as const),
  );
  update(Object.fromEntries(stored.filter(([, value]) => value !== null && value !== undefined)));
}

export function setAppPref<K extends keyof AppPrefs>(name: K, value: AppPrefs[K]): void {
  update({ [name]: value });
  void store.set(KEYS[name], value).then(() => store.save());
}

export const VIEW_MODE_PREFS = {
  search: "searchViewMode",
  magnets: "magnetsViewMode",
  library: "libraryViewMode",
} as const satisfies Record<ViewPage, keyof AppPrefs>;

/** Mode effectif d'une page : son exception, sinon le style par défaut. */
export function resolveViewMode(from: AppPrefs, page: ViewPage): ViewMode {
  const pref = from[VIEW_MODE_PREFS[page]];
  return pref === "default" ? from.defaultViewMode : pref;
}
