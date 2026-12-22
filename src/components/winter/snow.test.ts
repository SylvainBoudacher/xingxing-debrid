import { describe, expect, it } from "vitest";
import { flakeCount } from "./snow";

describe("flakeCount", () => {
  it("suit la surface de la fenêtre", () => {
    expect(flakeCount(900, 600)).toBe(60);
  });

  it("plafonne sur les très grands écrans", () => {
    expect(flakeCount(3840, 2160)).toBe(320);
  });
});
