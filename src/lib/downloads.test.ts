import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type ProgressHandler = (e: { payload: { id: string; downloaded: number; total: number } }) => void;
// Par défaut, download_to_dir ne se termine jamais : les téléchargements restent actifs.
const invoke = vi.fn((..._args: unknown[]): Promise<unknown> => new Promise(() => {}));
let onProgress: ProgressHandler | null = null;

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => invoke(...args),
}));

vi.mock("@tauri-apps/api/event", () => ({
  listen: async (_event: string, handler: ProgressHandler) => {
    onProgress = handler;
    return () => {};
  },
}));

vi.mock("@tauri-apps/plugin-store", () => ({
  LazyStore: class {
    async get() {
      return undefined;
    }
  },
}));

import {
  dismissDownload,
  getDownloadsSnapshot,
  recordDownloadFailure,
  startDownload,
  subscribeDownloads,
} from "@/lib/downloads";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("nom du fichier", () => {
  it("vient de l'API et non de l'URL débridée", async () => {
    void startDownload({ link: "https://cdn.example/abc/dl", filename: "Film.2024.mkv" });
    await vi.advanceTimersByTimeAsync(0);
    const [item] = getDownloadsSnapshot();
    expect(item.filename).toBe("Film.2024.mkv");
    dismissDownload(item.id);
  });
});

describe("échec d'un téléchargement", () => {
  async function fail(err: unknown) {
    invoke.mockRejectedValueOnce(err);
    await startDownload({ link: "https://cdn.example/dl", filename: "Film.mkv" });
    const [item] = getDownloadsSnapshot();
    dismissDownload(item.id);
    return item;
  }

  it("garde la cause typée renvoyée par Rust", async () => {
    const error = { kind: "link", message: "Le fichier n'est plus disponible." };
    expect(await fail(error)).toMatchObject({ status: "error", error });
  });

  it("garde le texte d'une erreur non typée", async () => {
    expect(await fail("panne")).toMatchObject({
      status: "error",
      error: { kind: "unknown", message: "panne" },
    });
  });

  it("ne traite pas une annulation comme une erreur", async () => {
    const item = await fail({ kind: "cancelled", message: "Téléchargement annulé." });
    expect(item.status).toBe("cancelled");
    expect(item.error).toBeUndefined();
  });

  it("liste un fichier dont le débridage a échoué", () => {
    recordDownloadFailure("Film.mkv", "Lien indisponible");
    const [item] = getDownloadsSnapshot();
    expect(item).toMatchObject({ filename: "Film.mkv", error: { message: "Lien indisponible" } });
    dismissDownload(item.id);
  });
});

describe("progression des téléchargements", () => {
  it("regroupe les événements en un seul rendu par intervalle", async () => {
    for (const n of [1, 2, 3]) {
      void startDownload({ link: `https://cdn.example/f${n}.mkv`, filename: `f${n}.mkv` });
    }
    await vi.advanceTimersByTimeAsync(0);
    const ids = getDownloadsSnapshot().map((d) => d.id);
    expect(ids).toHaveLength(3);

    const render = vi.fn();
    subscribeDownloads(render);

    // 3 téléchargements x 10 événements reçus dans le même intervalle.
    for (let step = 1; step <= 10; step++) {
      for (const id of ids) onProgress!({ payload: { id, downloaded: step * 100, total: 1000 } });
    }
    expect(render).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(100);
    expect(render).toHaveBeenCalledTimes(1);
    expect(getDownloadsSnapshot().map((d) => d.downloaded)).toEqual([1000, 1000, 1000]);
  });
});
