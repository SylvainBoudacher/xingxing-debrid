import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { revealItemInDir } from "@tauri-apps/plugin-opener";
import { LazyStore } from "@tauri-apps/plugin-store";
import { toast } from "sonner";
import { openSettingsPanel } from "@/lib/settingsNavigation";
import { DOWNLOAD_ERROR_TITLES, toDownloadError, type DownloadError } from "@/lib/downloadError";
import { networkErrorMessage } from "@/lib/networkError";
import { findLibraryEntry, resolveDownloadMeta, type DownloadMeta } from "@/lib/downloadMeta";
import { seriesSubdir } from "@/lib/seriesDownloadPath";

export type DownloadStatus = "active" | "done" | "error" | "cancelled";

export interface DownloadItem {
  id: string;
  filename: string;
  downloaded: number;
  total: number;
  status: DownloadStatus;
  /** Cause de l'échec, quand `status` vaut "error". */
  error?: DownloadError;
  /** Vitesse instantanée lissée, en octets/seconde (téléchargement en cours). */
  speed?: number;
  /** Chemin local du fichier, disponible une fois le téléchargement terminé. */
  path?: string;
  /** Type de fichier sans risque, ouvrable avec le programme par défaut de l'OS. */
  openable?: boolean;
  /** Ouverture dans l'application au lieu du programme par défaut de l'OS. */
  onOpen?: () => void;
  meta: DownloadMeta;
}

/** Réponse de la commande Rust unlock_link. */
export interface UnlockedLink {
  link: string;
  filename: string;
}

interface ProgressEvent {
  id: string;
  downloaded: number;
  total: number;
}

const store = new LazyStore("settings.json", { defaults: {}, autoSave: false });

const items = new Map<string, DownloadItem>();
// Dernier point de mesure (temps + octets) par téléchargement, pour la vitesse.
const timing = new Map<string, { time: number; bytes: number }>();
const listeners = new Set<() => void>();
let snapshot: DownloadItem[] = [];

function emit() {
  snapshot = [...items.values()];
  listeners.forEach((l) => l());
}

// La progression arrive ~10 fois par seconde et par téléchargement : on la
// regroupe en un seul rendu par intervalle, quel que soit le nombre de
// téléchargements en parallèle (chaque rendu remesure les lignes animées).
const PROGRESS_RENDER_MS = 100;
let progressTimer: ReturnType<typeof setTimeout> | null = null;

function emitProgress() {
  if (progressTimer) return;
  progressTimer = setTimeout(() => {
    progressTimer = null;
    emit();
  }, PROGRESS_RENDER_MS);
}

export function subscribeDownloads(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getDownloadsSnapshot(): DownloadItem[] {
  return snapshot;
}

// --- Progression d'un téléchargement groupé (lot de N en parallèle) ---------
// État agrégé exposé à une modal globale : combien d'éléments au total, combien
// terminés, combien en cours. `null` quand aucun lot n'est en cours.
export interface BulkDownloadProgress {
  total: number;
  done: number;
  active: number;
}

let bulk: BulkDownloadProgress | null = null;
let bulkSnapshot: BulkDownloadProgress | null = null;
const bulkListeners = new Set<() => void>();

function emitBulk() {
  bulkSnapshot = bulk ? { ...bulk } : null;
  bulkListeners.forEach((l) => l());
}

export function subscribeBulkDownload(cb: () => void): () => void {
  bulkListeners.add(cb);
  return () => bulkListeners.delete(cb);
}

export function getBulkDownloadSnapshot(): BulkDownloadProgress | null {
  return bulkSnapshot;
}

let bulkCancelled = false;

export function beginBulkDownload(total: number): void {
  bulk = { total, done: 0, active: 0 };
  bulkCancelled = false;
  emitBulk();
}

export function bulkTaskStart(): void {
  if (!bulk) return;
  bulk.active += 1;
  emitBulk();
}

export function bulkTaskEnd(): void {
  if (!bulk) return;
  bulk.active = Math.max(0, bulk.active - 1);
  bulk.done += 1;
  emitBulk();
}

export function endBulkDownload(): void {
  bulk = null;
  bulkCancelled = false;
  emitBulk();
}

export function isBulkCancelled(): boolean {
  return bulkCancelled;
}

// Nombre de téléchargements menés en parallèle lors d'un téléchargement groupé.
// Borné à [1, 8] ; 1 par défaut (comportement séquentiel historique).
export async function getDownloadBatchSize(): Promise<number> {
  const v = await store.get<number>("download_batch_size");
  return Math.min(8, Math.max(1, v ?? 1));
}

// Rangement des épisodes dans "Série/Saison n" (activé par défaut).
export async function getSeriesFoldersEnabled(): Promise<boolean> {
  return (await store.get<boolean>("download_series_folders")) ?? true;
}

let progressBound = false;
function ensureProgressListener() {
  if (progressBound) return;
  progressBound = true;
  listen<ProgressEvent>("download-progress", (e) => {
    const item = items.get(e.payload.id);
    if (!item || item.status !== "active") return;

    const now = performance.now();
    const prev = timing.get(e.payload.id);
    if (prev) {
      const dt = (now - prev.time) / 1000;
      const dBytes = e.payload.downloaded - prev.bytes;
      if (dt > 0 && dBytes >= 0) {
        const inst = dBytes / dt;
        // Lissage exponentiel pour une valeur stable malgré des chunks irréguliers.
        item.speed = item.speed ? item.speed * 0.7 + inst * 0.3 : inst;
      }
    }
    timing.set(e.payload.id, { time: now, bytes: e.payload.downloaded });

    item.downloaded = e.payload.downloaded;
    item.total = e.payload.total;
    emitProgress();
  });
}

function toastDownloadError(filename: string, error: DownloadError) {
  const title = DOWNLOAD_ERROR_TITLES[error.kind];
  if (error.kind === "destination") {
    // Un seul toast pour tout un lot : même id, même cause.
    toast.error(title, {
      id: "download-dir-error",
      description: error.message,
      duration: 10000,
      action: {
        label: "Changer le dossier",
        onClick: () => openSettingsPanel("downloads"),
      },
    });
    return;
  }
  toast.error(`${title} : ${filename}`, { description: error.message });
}

/**
 * Ajoute à la liste un fichier dont le téléchargement n'a pas pu démarrer (lien
 * non débridé) : dans un lot, chaque échec reste ainsi visible avec sa cause.
 */
export function recordDownloadFailure(filename: string, err: unknown): void {
  const id = crypto.randomUUID();
  items.set(id, {
    id,
    filename,
    meta: resolveDownloadMeta(filename),
    downloaded: 0,
    total: 0,
    status: "error",
    error: toDownloadError(err),
  });
  emit();
}

/**
 * Lance le téléchargement d'un lien débridé vers le dossier configuré (ou le
 * dossier Téléchargements de l'OS si aucun n'est défini). La promesse se résout
 * une fois le fichier écrit, ce qui permet d'enchaîner avec une limite de
 * concurrence côté appelant. La progression est suivie via l'overlay.
 *
 * Retourne le chemin local écrit, ou null si le téléchargement a échoué ou été
 * annulé. `subdir` range le fichier dans un sous-dossier du dossier configuré ;
 * sans lui, un épisode de série est rangé dans "Série/Saison n" si le réglage
 * est actif. `dir` force le dossier racine (par defaut : le dossier de
 * telechargement).
 */
export async function startDownload(
  { link: url, filename }: UnlockedLink,
  subdir?: string,
  dir?: string,
  onOpen?: () => void,
): Promise<string | null> {
  ensureProgressListener();
  const id = crypto.randomUUID();
  const baseDir = dir ?? (await store.get<string>("download_dir")) ?? "";

  const target =
    subdir ??
    ((await getSeriesFoldersEnabled())
      ? seriesSubdir(filename, findLibraryEntry(filename))
      : undefined);
  items.set(id, {
    id,
    filename,
    meta: resolveDownloadMeta(filename),
    downloaded: 0,
    total: 0,
    status: "active",
    onOpen,
  });
  emit();

  try {
    const path = await invoke<string>("download_to_dir", {
      id,
      url,
      filename,
      dir: baseDir,
      subdir: target,
    });
    const openable = await invoke<boolean>("can_open_file", { path });
    timing.delete(id);
    const item = items.get(id);
    if (item) {
      item.status = "done";
      item.downloaded = item.total || item.downloaded;
      item.speed = undefined;
      item.path = path;
      item.openable = openable;
      emit();
    }
    return path;
  } catch (err) {
    timing.delete(id);
    const item = items.get(id);
    if (!item) return null;
    item.speed = undefined;
    const error = toDownloadError(err);
    if (error.kind === "cancelled") {
      item.status = "cancelled";
    } else {
      item.status = "error";
      item.error = error;
      // Destination inutilisable (disque débranché ou plein, droits) : le
      // problème est le même pour tous les fichiers, on arrête le lot.
      if (error.kind === "destination") bulkCancelled = true;
      toastDownloadError(item.filename, error);
    }
    emit();
    return null;
  }
}

export async function cancelDownload(id: string): Promise<void> {
  await invoke("cancel_download", { id });
}

export async function cancelAllActiveDownloads(): Promise<void> {
  bulkCancelled = true;
  const active = [...items.values()].filter((i) => i.status === "active");
  await Promise.allSettled(active.map((i) => invoke("cancel_download", { id: i.id })));
}

export async function openDownload(id: string): Promise<void> {
  const item = items.get(id);
  if (!item?.path) return;
  if (item.onOpen) return item.onOpen();
  try {
    await invoke("open_file", { path: item.path });
  } catch (err) {
    toast.error(`Ouverture impossible : ${networkErrorMessage(err)}`);
  }
}

export async function revealDownload(id: string): Promise<void> {
  const item = items.get(id);
  if (!item?.path) return;
  try {
    await revealItemInDir(item.path);
  } catch (err) {
    toast.error(`Impossible d'ouvrir le dossier : ${networkErrorMessage(err)}`);
  }
}

export function dismissDownload(id: string): void {
  items.delete(id);
  timing.delete(id);
  emit();
}

export function clearFinishedDownloads(): void {
  for (const [id, item] of items) {
    if (item.status !== "active") {
      items.delete(id);
      timing.delete(id);
    }
  }
  emit();
}
