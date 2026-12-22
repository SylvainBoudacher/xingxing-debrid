import { fillEll } from "./duckDraw";

// Costume du Canard Père Noël, dans le repère du sprite (130x120, tête centrée
// vers (82,44), marge jusqu'à y=-35 pour le bonnet).

type Ctx = CanvasRenderingContext2D;
type Puff = [x: number, y: number, r: number];

const BEARD: Puff[] = [
  [58, 57, 5],
  [62, 64, 6.5],
  [69, 70, 7.5],
  [78, 76, 8.5],
  [88, 80, 9.5],
  [98, 78, 9],
  [105, 71, 7.5],
  [82, 68, 7],
  [92, 70, 8],
  [91, 88, 6.5],
];
const MUSTACHE: Puff[] = [
  [97, 63.5, 5],
  [104, 64, 5.2],
  [111, 63.5, 4],
];
const HAT_TIP: Puff[] = [[36, 7, 7.5]];
const HAT_BRIM: Puff[] = [
  [53, 21, 6.5],
  [61, 18, 7],
  [70, 16, 7.2],
  [79, 15.2, 7.4],
  [88, 15.6, 7.2],
  [97, 17.5, 7],
  [105, 21, 6.3],
];

// Trois passes sur tout le groupe, pour que les touffes fondent en un volume.
function drawFluff(c: Ctx, puffs: Puff[]) {
  for (const [x, y, r] of puffs) fillEll(c, x, y + 1.8, r + 0.6, r + 0.4, "#BCCBDD");
  for (const [x, y, r] of puffs) fillEll(c, x, y, r, r, "#F3F7FC");
  for (const [x, y, r] of puffs)
    fillEll(c, x - r * 0.2, y - r * 0.28, r * 0.62, r * 0.55, "#FFFFFF");
}

function fillRounded(c: Ctx, x: number, y: number, w: number, h: number, r: number, style: string) {
  c.fillStyle = style;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function drawBelt(c: Ctx) {
  c.strokeStyle = "#1D1A20";
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(44, 46);
  c.quadraticCurveTo(54, 84, 45, 118);
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.16)";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(41, 48);
  c.quadraticCurveTo(51, 84, 42, 116);
  c.stroke();
}

function drawSuit(c: Ctx) {
  c.save();
  // le corps et la queue, sans la tête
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
  // en produit, le rouge garde l'ombrage du plumage
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#E2323C";
  c.fillRect(0, 40, 110, 80);
  c.globalCompositeOperation = "source-over";
  const sheen = c.createRadialGradient(32, 62, 2, 32, 62, 34);
  sheen.addColorStop(0, "rgba(255,190,180,0.5)");
  sheen.addColorStop(1, "rgba(255,190,180,0)");
  c.fillStyle = sheen;
  c.fillRect(0, 40, 80, 60);
  drawBelt(c);
  c.restore();

  fillRounded(c, 41.5, 78, 15, 15, 3, "#B7811A");
  fillRounded(c, 41.5, 77, 15, 14, 3, "#FFD250");
  fillRounded(c, 45.5, 80.5, 7, 7, 1.5, "#1D1A20");
}

function drawHat(c: Ctx) {
  const g = c.createLinearGradient(50, -30, 96, 20);
  g.addColorStop(0, "#F0525A");
  g.addColorStop(0.55, "#D42B36");
  g.addColorStop(1, "#A81A26");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(107, 17);
  c.bezierCurveTo(106, -10, 88, -33, 62, -31);
  c.bezierCurveTo(44, -29, 34, -15, 32, 2);
  c.lineTo(42, 4);
  c.bezierCurveTo(44, -5, 49, -9, 55, -8);
  c.quadraticCurveTo(57, 4, 54, 17);
  c.closePath();
  c.fill();
  // pli du tissu
  c.strokeStyle = "rgba(90,0,12,0.35)";
  c.lineWidth = 2;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(55, -8);
  c.quadraticCurveTo(64, -14, 74, -10);
  c.stroke();
  drawFluff(c, HAT_TIP);
  drawFluff(c, HAT_BRIM);
}

export function drawSantaOutfit(c: Ctx) {
  drawSuit(c);
  drawFluff(c, BEARD);
  drawFluff(c, MUSTACHE);
  fillEll(c, 96, 29.5, 5.6, 2.3, "#FFFFFF"); // sourcil
  drawHat(c);
}
