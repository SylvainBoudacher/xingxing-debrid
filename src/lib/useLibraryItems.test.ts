import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { LibraryEntry } from "./library";
import { EMPTY_CATEGORIES } from "./libraryCategories";
import { DEFAULT_LIBRARY_PREFS } from "./libraryPrefs";
import type { LibraryDisplay } from "./useLibraryDisplay";
import { useLibraryItems, type LibraryItemsView } from "./useLibraryItems";

const entry: LibraryEntry = {
  infoHash: "a",
  title: "Alpha",
  provider: "c411",
  category: 2000,
  size: 1,
  addedAt: 1,
  files: [],
  enriched: true,
  watched: {},
};

it("garde les titres en tri manuel sans regroupement, pour la sélection", () => {
  let view: LibraryItemsView | undefined;
  const display = {
    prefs: { ...DEFAULT_LIBRARY_PREFS, sort: "manual", grouping: "none", filter: "all" },
    genreFilter: new Set<string>(),
  } as LibraryDisplay;
  function Probe() {
    view = useLibraryItems([entry], display, "", EMPTY_CATEGORIES);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));

  expect(view?.canReorder).toBe(true);
  expect(view?.displayItems).toHaveLength(1);
  expect(view?.blocks.flatMap((b) => b.sections.flatMap((s) => s.items))).toHaveLength(1);
});
