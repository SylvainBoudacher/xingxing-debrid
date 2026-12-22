import { Clapperboard, Gamepad2, HelpCircle, Package, Sparkles } from "lucide-react";
import { describe, expect, it } from "vitest";
import { getCategoryGroup, getCategoryIcon, isVideoCategory } from "./searchCategories";

describe("getCategoryGroup", () => {
  it("ramène une sous-catégorie à son groupe", () => {
    expect(getCategoryGroup(2060)).toBe(2000);
    expect(getCategoryGroup(5070)).toBe(5000);
    expect(getCategoryGroup(7030)).toBe(7000);
  });

  it("range l'inconnu dans Autres", () => {
    expect(getCategoryGroup(0)).toBe(0);
    expect(getCategoryGroup(9000)).toBe(0);
  });
});

describe("isVideoCategory", () => {
  it("accepte films et séries seulement", () => {
    expect([2000, 2060, 5000, 5070].every(isVideoCategory)).toBe(true);
    expect([0, 3000, 4000, 7030].some(isVideoCategory)).toBe(false);
  });
});

describe("getCategoryIcon", () => {
  it("donne priorité aux sous-catégories sur leur groupe", () => {
    expect(getCategoryIcon(2060).icon).toBe(Sparkles);
    expect(getCategoryIcon(2000).icon).toBe(Clapperboard);
    expect(getCategoryIcon(4050).icon).toBe(Gamepad2);
    expect(getCategoryIcon(4000).icon).toBe(Package);
    expect(getCategoryIcon(0).icon).toBe(HelpCircle);
  });
});
