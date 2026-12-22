import { describe, expect, it } from "vitest";
import { giftBox, giftPush, overGift } from "./bigGift";

const SIZES = [
  [800, 600],
  [1178, 933],
  [2560, 1440],
];

describe("gros cadeau", () => {
  it("reste centré, entier et sous la barre de recherche", () => {
    for (const [w, h] of SIZES) {
      const { x, y, size } = giftBox(w, h);
      expect(x).toBe(w / 2);
      expect(y - size * 0.75).toBeGreaterThan(h * 0.56);
      expect(y + size * 0.6).toBeLessThan(h);
    }
  });

  it("se clique sur la boîte et pas à côté", () => {
    const { x, y, size } = giftBox(1178, 933);
    expect(overGift(x, y, 1178, 933)).toBe(true);
    expect(overGift(x + size, y, 1178, 933)).toBe(false);
  });

  it("repousse un canard vers l'extérieur", () => {
    const { x, y } = giftBox(1178, 933);
    const push = giftPush(x + 20, y, 30, 1178, 933)!;
    expect(push.nx).toBeGreaterThan(0);
    expect(push.depth).toBeGreaterThan(0);
    expect(giftPush(x + 400, y, 30, 1178, 933)).toBeNull();
  });
});
