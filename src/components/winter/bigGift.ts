import { fillEll } from "../duckDraw";
import { drawFluff, line, shape, type Ctx } from "../christmas/drawing";
import { LIGHT_COLORS } from "./lights";

// Le gros cadeau posé au milieu de la mare, qui contient le Canard Père Noël.
// Dessiné dans un repère de 100 unités de large, centré sur la boîte.

export interface GiftBox {
  x: number;
  y: number;
  size: number;
}

// Déroulé de l'ouverture, en ms : la boîte tremble, le couvercle saute et le
// canard sort, puis la boîte disparaît.
export const GIFT_REVEAL_MS = 750;
const GIFT_FADE_MS = 1600;
export const GIFT_END_MS = 2200;

// Au milieu en largeur, mais sous la barre de recherche de l'accueil.
export function giftBox(w: number, h: number): GiftBox {
  return { x: w / 2, y: h * 0.73, size: Math.min(130, Math.max(88, h * 0.15)) };
}

export function overGift(px: number, py: number, w: number, h: number): boolean {
  const { x, y, size } = giftBox(w, h);
  return Math.abs(px - x) <= size * 0.58 && py >= y - size * 0.75 && py <= y + size * 0.5;
}

// Écarte ce qui nage dans la boîte. Renvoie le décalage à appliquer, ou null.
export function giftPush(px: number, py: number, radius: number, w: number, h: number) {
  const { x, y, size } = giftBox(w, h);
  const dx = px - x;
  const dy = py - y;
  const dist = Math.hypot(dx, dy) || 0.001;
  const depth = size * 0.55 + radius - dist;
  return depth > 0 ? { nx: dx / dist, ny: dy / dist, depth } : null;
}

function drawBase(c: Ctx) {
  const g = c.createLinearGradient(-50, 0, 50, 0);
  g.addColorStop(0, "#F0525A");
  g.addColorStop(0.5, "#D42B36");
  g.addColorStop(1, "#A81A26");
  shape(c, g, () => c.roundRect(-46, -22, 92, 70, 5));
  // pois du papier
  for (const [x, y] of [
    [-34, 2],
    [-22, 20],
    [-35, 36],
    [22, 6],
    [35, 22],
    [24, 38],
  ])
    fillEll(c, x, y, 3.4, 3.4, "rgba(255,255,255,0.22)");
  c.fillStyle = "rgba(70,0,10,0.28)"; // ombre du couvercle
  c.fillRect(-46, -22, 92, 7);
  const r = c.createLinearGradient(-11, 0, 11, 0);
  r.addColorStop(0, "#FFE9A0");
  r.addColorStop(0.5, "#FFD250");
  r.addColorStop(1, "#D99A1C");
  c.fillStyle = r;
  c.fillRect(-10, -22, 20, 70);
}

function drawLid(c: Ctx) {
  const g = c.createLinearGradient(-52, 0, 52, 0);
  g.addColorStop(0, "#FF6A70");
  g.addColorStop(0.5, "#E2323C");
  g.addColorStop(1, "#B81F2C");
  shape(c, g, () => c.roundRect(-52, -40, 104, 22, 5));
  shape(c, "rgba(255,255,255,0.22)", () => c.roundRect(-50, -39, 100, 5, 3));
  c.fillStyle = "#FFD250";
  c.fillRect(-10, -40, 20, 22);
  // nœud
  for (const side of [-1, 1]) {
    shape(c, "#D99A1C", () => {
      c.moveTo(0, -42);
      c.bezierCurveTo(side * 14, -72, side * 46, -70, side * 38, -50);
      c.bezierCurveTo(side * 34, -40, side * 14, -40, 0, -42);
    });
    shape(c, "#FFD250", () => {
      c.moveTo(0, -43);
      c.bezierCurveTo(side * 14, -69, side * 41, -67, side * 34, -51);
      c.bezierCurveTo(side * 30, -43, side * 14, -42, 0, -43);
    });
    line(c, "rgba(150,95,5,0.5)", 1.6, () => {
      c.moveTo(side * 7, -46);
      c.quadraticCurveTo(side * 16, -55, side * 26, -55);
    });
  }
  fillEll(c, 0, -44, 8, 7, "#E8B02E");
  fillEll(c, -1.5, -46, 5, 3.6, "#FFE9A0");
  drawFluff(c, [
    [-47, -40, 4.4],
    [-39, -42, 5.2],
    [-30, -41, 4.2],
    [38, -41.5, 4.6],
    [46, -40, 4],
  ]);
}

function drawGlow(ctx: Ctx, x: number, y: number, r: number, alpha: number) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(255,224,130,${alpha})`);
  g.addColorStop(1, "rgba(255,224,130,0)");
  fillEll(ctx, x, y, r, r, g);
}

function drawConfetti(ctx: Ctx, size: number, p: number) {
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (((i * 0.618) % 1) - 0.5) * 2.4;
    const reach = size * (0.8 + ((i * 0.37) % 1) * 1.1);
    const x = Math.cos(a) * reach * p;
    const y = -size * 0.3 + Math.sin(a) * reach * p + size * 1.3 * p * p;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.translate(x, y);
    ctx.rotate(i + p * 9);
    ctx.fillStyle = LIGHT_COLORS[i % LIGHT_COLORS.length];
    ctx.fillRect(-3, -1.8, 6, 3.6);
    ctx.restore();
  }
}

// `opening` : temps écoulé depuis le clic, ou null tant que la boîte est fermée.
export function drawBigGift(ctx: Ctx, w: number, h: number, t: number, opening: number | null) {
  const { x, y, size } = giftBox(w, h);
  const k = size / 100;
  const shakes = opening !== null && opening < GIFT_REVEAL_MS;
  const nudge = Math.max(0, Math.sin(t * 0.0011) - 0.93) * 14; // petit sursaut, pour l'appel
  const amp = shakes ? 0.04 + (opening / GIFT_REVEAL_MS) * 0.08 : nudge * 0.07;
  const lift = opening === null ? 0 : Math.max(0, (opening - GIFT_REVEAL_MS) / 850);
  const fade =
    opening === null
      ? 1
      : 1 - Math.min(1, Math.max(0, (opening - GIFT_FADE_MS) / (GIFT_END_MS - GIFT_FADE_MS)));

  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.0016) * 3);
  ctx.globalAlpha = fade;
  drawGlow(ctx, 0, 0, size * 1.25, 0.3 + Math.sin(t * 0.0025) * 0.1);
  // ronds dans l'eau
  for (let i = 0; i < 2; i++) {
    const p = (t * 0.00035 + i * 0.5) % 1;
    ctx.globalAlpha = fade * (1 - p) * 0.4;
    line(ctx, "#FFFFFF", 1.4, () =>
      ctx.ellipse(
        0,
        size * 0.44,
        size * (0.5 + p * 0.4),
        size * (0.12 + p * 0.1),
        0,
        0,
        Math.PI * 2,
      ),
    );
  }
  ctx.globalAlpha = fade;
  fillEll(ctx, 0, size * 0.48, size * 0.56, size * 0.12, "rgba(0,0,0,0.2)");

  ctx.save();
  ctx.rotate(Math.sin(t * (shakes ? 0.045 : 0.03)) * amp + Math.sin(t * 0.0012) * 0.02);
  ctx.scale(k, k);
  drawBase(ctx);
  if (lift === 0) drawLid(ctx);
  ctx.restore();

  if (lift > 0) {
    const p = Math.min(1, lift);
    drawGlow(ctx, 0, -size * 0.25, size * (0.6 + p), 0.95 * (1 - p));
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.translate(size * 0.9 * p, -size * (2.2 * p - 1.5 * p * p));
    ctx.rotate(p * 2.2);
    ctx.scale(k, k);
    drawLid(ctx);
    ctx.restore();
    drawConfetti(ctx, size, p);
  }
  ctx.restore();
}
