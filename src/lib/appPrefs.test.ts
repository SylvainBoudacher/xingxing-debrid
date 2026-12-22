import { beforeEach, describe, expect, it, vi } from "vitest";

// Store en mémoire pour remplacer le LazyStore de Tauri.
const backing = new Map<string, unknown>();

vi.mock("@tauri-apps/plugin-store", () => ({
  LazyStore: class {
    async get(key: string) {
      return backing.get(key);
    }
    async set(key: string, value: unknown) {
      backing.set(key, value);
    }
    async save() {}
  },
}));

// Module rechargé à chaque test : les préférences y sont gardées en mémoire.
let lib: typeof import("./appPrefs");

beforeEach(async () => {
  backing.clear();
  vi.resetModules();
  lib = await import("./appPrefs");
});

describe("loadAppPrefs", () => {
  it("garde les valeurs par défaut quand rien n'est enregistré", async () => {
    await lib.loadAppPrefs();
    expect(lib.getAppPrefs()).toMatchObject({ hideNfoFiles: true, patchnotesSeen: null });
  });

  it("lit les valeurs enregistrées, même à false", async () => {
    backing.set("hide_nfo_files", false);
    backing.set("patchnotes_seen", "1.7.8");
    await lib.loadAppPrefs();
    expect(lib.getAppPrefs()).toMatchObject({
      hideNfoFiles: false,
      skipNfoDownload: true,
      patchnotesSeen: "1.7.8",
    });
  });
});

describe("setAppPref", () => {
  it("applique le changement tout de suite et prévient les abonnés", async () => {
    await lib.loadAppPrefs();
    const seen: boolean[] = [];
    lib.subscribeAppPrefs(() => seen.push(lib.getAppPrefs().hideNfoFiles));
    lib.setAppPref("hideNfoFiles", false);
    expect(seen).toEqual([false]);
  });

  it("enregistre sous la clé historique du réglage", () => {
    lib.setAppPref("magnetsViewMode", "detailed");
    expect(backing.get("view_mode")).toBe("detailed");
  });
});

describe("resolveViewMode", () => {
  it("suit le style par défaut sans exception pour la page", () => {
    lib.setAppPref("defaultViewMode", "detailed");
    expect(lib.resolveViewMode(lib.getAppPrefs(), "library")).toBe("detailed");
  });

  it("fait passer l'exception de la page avant le style par défaut", () => {
    lib.setAppPref("defaultViewMode", "detailed");
    lib.setAppPref("searchViewMode", "simple");
    expect(lib.resolveViewMode(lib.getAppPrefs(), "search")).toBe("simple");
    expect(lib.resolveViewMode(lib.getAppPrefs(), "magnets")).toBe("detailed");
  });
});
