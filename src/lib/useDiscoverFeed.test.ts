import { feedsFor } from "@/lib/useDiscoverFeed";
import { describe, expect, it } from "vitest";

describe("feedsFor", () => {
  it("propose Noël sur les films, en saison seulement", () => {
    expect(feedsFor("movie", true)).toContain("christmas");
    expect(feedsFor("movie", false)).not.toContain("christmas");
  });

  it("garde Letterboxd et Noël hors des autres onglets", () => {
    for (const tab of ["tv", "animation"] as const) {
      expect(feedsFor(tab, true)).toEqual(["top_rated", "trending", "now_playing"]);
    }
  });
});
