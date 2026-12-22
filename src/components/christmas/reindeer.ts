import { fillEll } from "../duckDraw";
import { type Ctx, drawBell, drawFluff, line, onBody, onHead, shape } from "./drawing";

function drawAntler(c: Ctx, x: number, y: number, s: number, col: string, w: number) {
  line(c, col, w, () => {
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 9 * s, y - 14, x - 5 * s, y - 27);
    c.quadraticCurveTo(x - 3 * s, y - 34, x + 4 * s, y - 38);
    c.moveTo(x - 6.5 * s, y - 15);
    c.quadraticCurveTo(x - 17 * s, y - 17, x - 20 * s, y - 27);
    c.moveTo(x - 5.5 * s, y - 24);
    c.quadraticCurveTo(x + 5 * s, y - 22, x + 9 * s, y - 29);
  });
}

export function drawReindeerBack(c: Ctx) {
  drawAntler(c, 90, 17, -1, "#5E3A1C", 7);
  drawAntler(c, 90, 17, -1, "#9C6B3C", 4.4);
}

export function drawReindeer(c: Ctx) {
  onBody(c, () => {
    fillEll(c, 72, 112, 44, 21, "rgba(248,226,190,0.75)");
    for (const [x, y, r] of [
      [22, 72, 3.4],
      [33, 64, 3],
      [31, 79, 2.8],
      [44, 71, 3],
      [19, 84, 2.4],
    ])
      fillEll(c, x, y, r, r * 0.85, "rgba(255,240,215,0.85)");
  });
  drawFluff(c, [
    [12, 58, 5],
    [17, 54, 4.5],
    [18, 61, 4.5],
  ]);
  onHead(c, () => fillEll(c, 104, 66, 25, 17, "rgba(248,226,190,0.8)"));
  // oreille
  c.save();
  c.translate(56, 27);
  c.rotate(0.45);
  fillEll(c, -7, 0, 14, 7.5, "#7A4A24");
  fillEll(c, -7, -0.6, 12.4, 6.2, "#A66A3A");
  fillEll(c, -7, 0.6, 8.5, 3.4, "#EDB9A0");
  c.restore();
  drawAntler(c, 72, 17, 1, "#5E3A1C", 7);
  drawAntler(c, 72, 17, 1, "#B98450", 4.6);
  drawFluff(c, [
    [72, 15, 4.6],
    [79, 12.5, 5],
    [86, 13.5, 4.4],
  ]);
  // bec redessiné par-dessus le museau clair
  const g = c.createLinearGradient(0, 46, 0, 62);
  g.addColorStop(0, "#F0A04C");
  g.addColorStop(1, "#C96F1E");
  shape(c, g, () => {
    c.moveTo(102, 48);
    c.quadraticCurveTo(127, 47, 121, 57);
    c.quadraticCurveTo(115, 63, 101, 60);
  });
  line(c, "rgba(90,40,0,0.5)", 1.5, () => {
    c.moveTo(104, 56);
    c.quadraticCurveTo(113, 57.5, 119, 56);
  });
  fillEll(c, 91, 53, 5, 3.2, "rgba(255,120,110,0.4)");
  // collier
  line(c, "#8E1620", 9, () => {
    c.moveTo(56, 67);
    c.quadraticCurveTo(76, 84, 107, 69);
  });
  line(c, "#D42B36", 6.6, () => {
    c.moveTo(56, 66);
    c.quadraticCurveTo(76, 83, 107, 68);
  });
  for (const [x, y] of [
    [63, 72],
    [74, 76.5],
    [98, 74],
  ])
    drawBell(c, x, y + 1.5, 3.6);
  drawBell(c, 86, 81, 6);
  // nez
  fillEll(c, 119, 48, 8.6, 8.2, "#9E0F1B");
  fillEll(c, 118.8, 47.4, 7.8, 7.4, "#F0212F");
  fillEll(c, 116, 44.4, 2.7, 2.1, "rgba(255,255,255,0.9)");
}

// Le nez de Rodolphe, qui s'allume et s'éteint.
export function drawReindeerGlow(c: Ctx, t: number, dark: boolean) {
  const k = 0.5 + 0.5 * Math.sin(t * 0.004),
    R = 25 + k * 9;
  c.globalCompositeOperation = "lighter";
  const g = c.createRadialGradient(119, 47, 1, 119, 47, R);
  g.addColorStop(0, `rgba(255,60,50,${(dark ? 0.55 : 0.5) * (0.4 + 0.6 * k)})`);
  g.addColorStop(1, "rgba(255,40,40,0)");
  fillEll(c, 119, 47, R, R, g);
  c.globalCompositeOperation = "source-over";
}
