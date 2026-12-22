import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LibraryEntry, RecordDownloadInput } from "./library";

// Store en mémoire pour remplacer le LazyStore de Tauri. Les valeurs sont
// clonées, comme à travers l'IPC.
const backing = new Map<string, unknown>();
const saveSpy = vi.fn(async () => {});
const setSpy = vi.fn(async (k: string, v: unknown) => {
  backing.set(k, structuredClone(v));
});

vi.mock("@tauri-apps/plugin-store", () => ({
  LazyStore: class {
    async get(key: string) {
      return structuredClone(backing.get(key));
    }
    set(key: string, value: unknown) {
      return setSpy(key, value);
    }
    save() {
      return saveSpy();
    }
  },
}));

const video = { name: "Show.S01E01.mkv", link: "l1", size: 100 };

function entry(over: Partial<LibraryEntry> = {}): LibraryEntry {
  return {
    infoHash: "hash",
    title: "Title",
    provider: "c411",
    category: 0,
    size: 0,
    addedAt: 0,
    files: [],
    enriched: true,
    watched: {},
    ...over,
  };
}

function download(infoHash: string, over: Partial<RecordDownloadInput> = {}): RecordDownloadInput {
  return {
    infoHash,
    title: infoHash,
    provider: "c411",
    category: 0,
    size: 10,
    files: [video],
    enriched: true,
    ...over,
  };
}

const onDisk = () => (backing.get("library") as LibraryEntry[] | undefined) ?? [];
const hashes = (entries: LibraryEntry[] | null) => entries?.map((e) => e.infoHash);

// Module rechargé à chaque test : la bibliothèque y est gardée en mémoire.
let lib: typeof import("./library");

beforeEach(async () => {
  vi.useFakeTimers();
  backing.clear();
  setSpy.mockClear();
  saveSpy.mockClear();
  vi.resetModules();
  lib = await import("./library");
});
afterEach(() => vi.useRealTimers());

describe("recordDownload", () => {
  it("insère une nouvelle entrée", async () => {
    await lib.recordDownload(download("h1", { title: "New" }));
    expect(onDisk()).toHaveLength(1);
    expect(onDisk()[0].title).toBe("New");
  });

  it("conserve releaseName quand une mise à jour ne le fournit pas", async () => {
    const releaseName = "Aventures.Croisees.2026.MULTI.VFF.1080p.WEBRip.x265-TyHD";
    await lib.recordDownload(download("h1", { files: [], enriched: false, releaseName }));
    await lib.recordDownload(download("h1", { title: "Swapped" }));
    expect(onDisk()[0].releaseName).toBe(releaseName);
  });

  it("met à jour en préservant addedAt et l'état de visionnage", async () => {
    backing.set("library", [
      entry({ infoHash: "h1", addedAt: 123, files: [video], watched: { [video.name]: true } }),
    ]);
    await lib.recordDownload(download("h1", { title: "Renamed" }));
    expect(onDisk()).toHaveLength(1);
    expect(onDisk()[0]).toMatchObject({
      addedAt: 123,
      title: "Renamed",
      watched: { [video.name]: true },
    });
  });

  it("garde une modification pas encore écrite sur disque", async () => {
    backing.set("library", [entry({ infoHash: "h1", files: [video] })]);
    await lib.loadLibrary();
    lib.updateLibrary((prev) => prev.map((e) => lib.setWholeWatched(e, true)));
    await lib.recordDownload(download("h2"));
    vi.advanceTimersByTime(400);
    expect(hashes(onDisk())).toEqual(["h1", "h2"]);
    expect(onDisk()[0].watched[video.name]).toBe(true);
  });

  it("garde les deux entrées de deux ajouts simultanés", async () => {
    await Promise.all([lib.recordDownload(download("h1")), lib.recordDownload(download("h2"))]);
    expect(hashes(onDisk())).toEqual(["h1", "h2"]);
  });
});

describe("cache mémoire", () => {
  it("prefetchLibrary alimente le cache synchrone", async () => {
    backing.set("library", [entry({ infoHash: "h1" })]);
    await lib.prefetchLibrary();
    expect(hashes(lib.getCachedLibrary())).toEqual(["h1"]);
  });

  it("saveLibrary met le cache à jour", async () => {
    await lib.saveLibrary([entry({ infoHash: "h2" })]);
    expect(hashes(lib.getCachedLibrary())).toEqual(["h2"]);
    expect(saveSpy).toHaveBeenCalledTimes(1);
  });

  it("loadLibrary rend la modification en attente, pas l'ancien fichier", async () => {
    backing.set("library", [entry({ infoHash: "h1" })]);
    await lib.loadLibrary();
    lib.updateLibrary(() => []);
    expect(await lib.loadLibrary()).toEqual([]);
  });
});

describe("updateLibrary / flushLibrary", () => {
  it("n'efface pas une entrée ajoutée pendant que la page est ouverte", async () => {
    backing.set("library", [entry({ infoHash: "h1", files: [video] })]);
    await lib.loadLibrary();
    await lib.recordDownload(download("h2"));
    lib.updateLibrary((prev) =>
      prev.map((e) => (e.infoHash === "h1" ? lib.setWholeWatched(e, true) : e)),
    );
    vi.advanceTimersByTime(400);
    expect(hashes(onDisk())).toEqual(["h1", "h2"]);
    expect(onDisk()[0].watched[video.name]).toBe(true);
  });

  it("appelée avant la première lecture, part du contenu du disque", async () => {
    backing.set("library", [entry({ infoHash: "h1" })]);
    lib.updateLibrary((prev) => [...prev, entry({ infoHash: "h2" })]);
    await vi.advanceTimersByTimeAsync(400);
    expect(hashes(onDisk())).toEqual(["h1", "h2"]);
  });

  it("met le cache à jour tout de suite mais écrit après le délai", async () => {
    await lib.loadLibrary();
    lib.updateLibrary(() => [entry({ infoHash: "d1" })]);
    expect(hashes(lib.getCachedLibrary())).toEqual(["d1"]);
    expect(setSpy).not.toHaveBeenCalled();
    vi.advanceTimersByTime(400);
    expect(setSpy).toHaveBeenCalledTimes(1);
  });

  it("regroupe une rafale en une seule écriture", async () => {
    await lib.loadLibrary();
    for (const infoHash of ["a", "b", "c"]) {
      lib.updateLibrary((prev) => [...prev, entry({ infoHash })]);
    }
    vi.advanceTimersByTime(400);
    expect(setSpy).toHaveBeenCalledTimes(1);
    expect(hashes(onDisk())).toEqual(["a", "b", "c"]);
  });

  it("flushLibrary force l'écriture en attente", async () => {
    await lib.loadLibrary();
    lib.updateLibrary(() => [entry({ infoHash: "f" })]);
    lib.flushLibrary();
    expect(setSpy).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(400);
    expect(setSpy).toHaveBeenCalledTimes(1); // pas de double écriture
  });

  it("flushLibrary ne fait rien sans écriture en attente", () => {
    lib.flushLibrary();
    expect(setSpy).not.toHaveBeenCalled();
  });
});

describe("subscribeLibrary", () => {
  it("prévient les abonnés d'un ajout et d'une modification", async () => {
    await lib.loadLibrary();
    const seen: (string[] | undefined)[] = [];
    const unsubscribe = lib.subscribeLibrary(() => seen.push(hashes(lib.getCachedLibrary())));
    await lib.recordDownload(download("h1"));
    lib.updateLibrary(() => []);
    unsubscribe();
    lib.updateLibrary(() => [entry()]);
    expect(seen).toEqual([["h1"], []]);
  });
});
