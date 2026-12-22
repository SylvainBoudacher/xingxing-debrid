import { fillEll } from "../duckDraw";

// Outils de dessin des canards de Noël, dans le repère du sprite (130x120, tête
// centrée vers (82,44), marge jusqu'à y=-35 pour les coiffes).

export type Ctx = CanvasRenderingContext2D;
type Puff = [x: number, y: number, r: number];
type Fill = string | CanvasGradient;

export function line(c: Ctx, color: string, width: number, path: () => void) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  path();
  c.stroke();
}

export function shape(c: Ctx, fill: Fill, path: () => void) {
  c.fillStyle = fill;
  c.beginPath();
  path();
  c.closePath();
  c.fill();
}

// Restreint le dessin au corps et à la queue, sans la tête.
export function clipBody(c: Ctx) {
  c.beginPath();
  c.rect(-5, -35, 140, 160);
  c.ellipse(82, 44, 32, 32, 0, 0, Math.PI * 2);
  c.clip("evenodd");
  c.beginPath();
  c.ellipse(56, 82, 46, 32, 0, 0, Math.PI * 2);
  c.moveTo(16, 70);
  c.quadraticCurveTo(0, 60, 14, 54);
  c.quadraticCurveTo(26, 60, 30, 74);
  c.closePath();
  c.clip();
}

export function onBody(c: Ctx, paint: () => void) {
  c.save();
  clipBody(c);
  paint();
  c.restore();
}

export function onHead(c: Ctx, paint: () => void) {
  c.save();
  c.beginPath();
  c.ellipse(82, 44, 32, 32, 0, 0, Math.PI * 2);
  c.clip();
  paint();
  c.restore();
}

// Trois passes sur tout le groupe, pour que les touffes fondent en un volume.
export function drawFluff(c: Ctx, puffs: Puff[]) {
  for (const [x, y, r] of puffs) fillEll(c, x, y + 1.8, r + 0.6, r + 0.4, "#BCCBDD");
  for (const [x, y, r] of puffs) fillEll(c, x, y, r, r, "#F3F7FC");
  for (const [x, y, r] of puffs)
    fillEll(c, x - r * 0.2, y - r * 0.28, r * 0.62, r * 0.55, "#FFFFFF");
}

export function drawBell(c: Ctx, x: number, y: number, r: number) {
  fillEll(c, x, y + 1, r + 0.5, r + 0.5, "#9A6A10");
  fillEll(c, x, y, r, r, "#F6C231");
  fillEll(c, x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3, "#FFF3B8");
  line(c, "#7A4E08", 1.1, () => {
    c.moveTo(x - r * 0.6, y + r * 0.25);
    c.lineTo(x + r * 0.6, y + r * 0.25);
  });
  fillEll(c, x, y + r * 0.6, 1.1, 1.1, "#5A3804");
}

export function drawStar(
  c: Ctx,
  x: number,
  y: number,
  radius: number,
  fill: string,
  inner = 0.45,
  points = 5,
) {
  shape(c, fill, () => {
    for (let i = 0; i < points * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      const r = i % 2 ? radius * inner : radius;
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
  });
}
