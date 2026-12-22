import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LibraryEntry } from "./library";

const backing = new Map<string, unknown>();
const toastSuccess = vi.hoisted(() => vi.fn());

vi.mock("sonner", () => ({ toast: { success: toastSuccess } }));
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

function entry(infoHash: string): LibraryEntry {
  return {
    infoHash,
    title: infoHash,
    provider: "c411",
    category: 2000,
    size: 1,
    addedAt: 1,
    files: [{ name: `${infoHash}.mkv`, size: 1, link: infoHash }],
    enriched: true,
    watched: {},
  };
}

let library: typeof import("./library");
let actions: typeof import("./libraryActions");
const hashes = () => library.getCachedLibrary()?.map((e) => e.infoHash);

beforeEach(async () => {
  vi.resetModules();
  toastSuccess.mockClear();
  backing.set("library", [entry("a"), entry("b"), entry("c")]);
  library = await import("./library");
  actions = await import("./libraryActions");
  await library.loadLibrary();
});

describe("suppression annulable", () => {
  it("retire les titres, puis les remet sans doublon", () => {
    actions.removeTitle(["a", "b"]);
    expect(hashes()).toEqual(["c"]);
    const undo = toastSuccess.mock.calls[0][1].action.onClick;
    undo();
    undo();
    expect(hashes()).toEqual(["c", "a", "b"]);
  });

  it("n'annonce rien si aucun titre ne correspond", () => {
    actions.removeTitle(["inconnu"]);
    expect(toastSuccess).not.toHaveBeenCalled();
  });
});

describe("setEntriesWatched", () => {
  it("ne touche que les entrées visées", () => {
    actions.setEntriesWatched(new Set(["b"]), true);
    const seen = library.getCachedLibrary()!.filter(library.isWholeWatched);
    expect(seen.map((e) => e.infoHash)).toEqual(["b"]);
  });
});
