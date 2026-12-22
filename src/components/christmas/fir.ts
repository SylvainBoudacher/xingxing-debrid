import { fillEll, tri } from "../duckDraw";
import { drawBulb, LIGHT_COLORS, twinkle } from "../winter/lights";
import { type Ctx, drawFluff, drawStar, line, onBody, shape } from "./drawing";

const BULBS: [number, number][] = [
  [20, 70],
  [30, 80],
  [43, 86],
  [57, 86],
  [70, 81],
  [24, 95],
  [40, 103],
  [58, 105],
  [76, 100],
  [91, 90],
  [58, 15],
  [69, 20.5],
  [82, 22],
  [95, 20],
  [104, 15],
  [69, -3],
  [79, 0],
  [90, -2],
];
function drawFringe(
  c: Ctx,
  y: number,
  x0: number,
  x1: number,
  sag: number,
  len: number,
  top: string,
  tip: string,
) {
  const n = Math.round((x1 - x0) / 8);
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      x = x0 + (x1 - x0) * u,
      yy = y + Math.sin(u * Math.PI) * sag,
      lean = (u - 0.5) * 5;
    tri(
      c,
      [
        [x - 6, yy - 6],
        [x + 6, yy - 6],
        [x + lean, yy + len + 1.8],
      ],
      "rgba(0,35,15,0.35)",
    );
    tri(
      c,
      [
        [x - 6, yy - 6],
        [x + 6, yy - 6],
        [x + lean, yy + len],
      ],
      i % 2 ? top : tip,
    );
  }
}

export function drawFir(c: Ctx) {
  onBody(c, () => {
    drawFringe(c, 60, -2, 60, 2, 9, "#2C8E50", "#37A862");
    drawFringe(c, 73, 4, 106, 5, 10, "#248047", "#2F9A57");
    drawFringe(c, 87, 6, 106, 6, 10, "#1D6E3C", "#288A4C");
    drawFringe(c, 101, 14, 98, 6, 10, "#175C31", "#207541");
  });
  // jupe de branches sous la tête
  drawFringe(c, 68, 57, 106, 7, 9, "#2C8E50", "#3BB067");
  // cône à deux étages
  const g = c.createLinearGradient(54, 0, 108, 0);
  g.addColorStop(0, "#4CC579");
  g.addColorStop(0.5, "#2C9654");
  g.addColorStop(1, "#17653A");
  shape(c, g, () => {
    c.moveTo(80, -14);
    c.quadraticCurveTo(66, 6, 49, 17);
    c.quadraticCurveTo(80, 30, 113, 17);
    c.quadraticCurveTo(95, 6, 80, -14);
  });
  drawFringe(c, 18, 52, 110, 5, 7, "#207541", "#2F9A57");
  shape(c, g, () => {
    c.moveTo(80, -28);
    c.quadraticCurveTo(71, -10, 58, -2);
    c.quadraticCurveTo(80, 8, 102, -2);
    c.quadraticCurveTo(89, -10, 80, -28);
  });
  drawFringe(c, -1, 61, 99, 4, 6, "#248047", "#37A862");
  // neige posée
  drawFluff(c, [
    [53, 14, 3.4],
    [58, 11.5, 3.6],
    [63, 8, 3],
  ]);
  drawFluff(c, [
    [94, -4, 3],
    [98, -2.4, 2.8],
  ]);
  drawFluff(c, [
    [24, 57, 3.4],
    [30, 54.5, 4],
    [37, 53.4, 3.6],
  ]);
  drawFluff(c, [
    [12, 55, 3.4],
    [16, 53.4, 3],
  ]);
  // fil de la guirlande
  const wire = "#0F4022";
  line(c, wire, 1.4, () => {
    c.moveTo(16, 66);
    c.quadraticCurveTo(44, 98, 76, 78);
    c.moveTo(18, 92);
    c.quadraticCurveTo(58, 118, 100, 84);
    c.moveTo(52, 12);
    c.quadraticCurveTo(80, 31, 110, 12);
    c.moveTo(63, -6);
    c.quadraticCurveTo(80, 5, 96, -5);
  });
  // boules
  for (const [x, y, r, col] of [
    [33, 94, 5, "#E0263A"],
    [66, 94, 5, "#F6C231"],
    [84, 104, 4.4, "#E0263A"],
    [49, 74, 4.4, "#5BB8FF"],
  ] as [number, number, number, string][]) {
    fillEll(c, x, y + 1, r + 0.4, r + 0.4, "rgba(0,30,10,0.4)");
    fillEll(c, x, y, r, r, col);
    fillEll(c, x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.26, "rgba(255,255,255,0.85)");
    c.fillStyle = "#D9A93A";
    c.fillRect(x - 1.3, y - r - 1.6, 2.6, 2.2);
  }
  fillEll(c, 90, 53.5, 5.4, 3.4, "rgba(255,130,130,0.45)");
  drawStar(c, 80, -25.5, 9.6, "#C98A00");
  drawStar(c, 80, -26, 8.6, "#FFD84A");
  drawStar(c, 79.4, -27, 4, "#FFF6C4");
}

export function drawFirStarGlow(c: Ctx, t: number) {
  const r = 26 + Math.sin(t * 0.003) * 4,
    g = c.createRadialGradient(80, -26, 1, 80, -26, r);
  g.addColorStop(0, "rgba(255,225,110,0.7)");
  g.addColorStop(1, "rgba(255,225,110,0)");
  fillEll(c, 80, -26, r, r, g);
}

export function drawFirLights(c: Ctx, t: number, dark: boolean) {
  BULBS.forEach(([x, y], i) => drawBulb(c, x, y, 2.3, LIGHT_COLORS[i % 5], twinkle(t, i), dark));
}
