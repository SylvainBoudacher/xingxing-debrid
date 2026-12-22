import { drawBulb, LIGHT_COLORS, twinkle } from "./lights";

// Décor posé sur la rive : neige de l'étal, sapin et bonhomme de neige.

type Ctx = CanvasRenderingContext2D;

function groundShadow(ctx: Ctx, x: number, y: number, rx: number, ry: number) {
  ctx.fillStyle = "rgba(40,70,120,0.2)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// x, y, w : coin haut gauche et largeur du toit de l'étal.
export function drawStallSnow(ctx: Ctx, x: number, y: number, w: number, dark: boolean) {
  ctx.fillStyle = dark ? "#D3E0F5" : "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 4);
  ctx.quadraticCurveTo(x - 2, y - 7, x + 14, y - 6);
  ctx.quadraticCurveTo(x + w / 2, y - 11, x + w - 14, y - 6);
  ctx.quadraticCurveTo(x + w + 2, y - 7, x + w + 3, y + 4);
  // bord inférieur qui goutte
  for (let i = 5; i >= 0; i--) {
    const x1 = x - 3 + (i * (w + 6)) / 6;
    ctx.quadraticCurveTo(x1 + 6, y + 5 + (i % 2) * 5, x1, y + 3);
  }
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(80,110,165,0.6)" : "rgba(130,170,210,0.75)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

const TREE_LIGHTS = [
  [-0.2, 0.17],
  [0.03, 0.2],
  [0.21, 0.19],
  [-0.12, 0.42],
  [0.12, 0.4],
  [-0.02, 0.6],
  [0.06, 0.75],
];

function drawStar(ctx: Ctx, x: number, y: number, t: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, 24);
  g.addColorStop(0, `rgba(255,225,120,${0.5 + Math.sin(t * 0.003) * 0.15})`);
  g.addColorStop(1, "rgba(255,225,120,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - 24, y - 24, 48, 48);
  ctx.fillStyle = "#FFD84D";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 3.4 : 8;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.fill();
}

export function drawTree(
  ctx: Ctx,
  x: number,
  base: number,
  height: number,
  t: number,
  dark: boolean,
) {
  groundShadow(ctx, x + 4, base, height * 0.36, 5);
  ctx.fillStyle = dark ? "#4A3322" : "#7A5535";
  ctx.fillRect(x - 4, base - 12, 8, 12);

  const greens = dark ? ["#12492F", "#175839", "#1C6843"] : ["#1F7A4A", "#258A55", "#2E9A61"];
  greens.forEach((green, i) => {
    const y1 = base - 9 - i * height * 0.25;
    const y0 = y1 - height * 0.4;
    const hw = height * (0.36 - i * 0.085);
    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.quadraticCurveTo(x + hw * 0.45, y1 - height * 0.12, x + hw, y1);
    ctx.quadraticCurveTo(x, y1 + 8, x - hw, y1);
    ctx.quadraticCurveTo(x - hw * 0.45, y1 - height * 0.12, x, y0);
    ctx.fill();
    ctx.fillStyle = dark ? "#C4D4EE" : "#FFFFFF";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + side * hw * 0.72, y1 - 3, hw * 0.24, 2.8, side * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  TREE_LIGHTS.forEach(([ox, oy], i) =>
    drawBulb(
      ctx,
      x + ox * height,
      base - oy * height - 4,
      2.7,
      LIGHT_COLORS[i % LIGHT_COLORS.length],
      twinkle(t, i * 1.7),
      dark,
    ),
  );
  drawStar(ctx, x, base - height * 0.92 - 4, t);
}

export function drawSnowman(ctx: Ctx, x: number, base: number, dark: boolean) {
  const ball = (y: number, r: number) => {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, dark ? "#DCE7F8" : "#FFFFFF");
    g.addColorStop(1, dark ? "#8FA6CE" : "#C6DDF0");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  groundShadow(ctx, x + 3, base + 1, 19, 4);
  ball(base - 14, 16);
  ball(base - 36, 11.5);

  ctx.fillStyle = "#D83A45"; // écharpe
  ctx.beginPath();
  ctx.roundRect(x - 10, base - 29, 20, 4.5, 2);
  ctx.roundRect(x + 3, base - 27, 5, 13, 2);
  ctx.fill();

  ctx.fillStyle = "#1F2937"; // yeux, boutons, chapeau
  for (const [ox, oy, r] of [
    [-4, -39, 1.5],
    [4, -39, 1.5],
    [0, -18, 1.4],
    [0, -11, 1.4],
  ]) {
    ctx.beginPath();
    ctx.arc(x + ox, base + oy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(x - 11, base - 48, 22, 3);
  ctx.fillRect(x - 7, base - 59, 14, 12);
  ctx.fillStyle = "#D83A45";
  ctx.fillRect(x - 7, base - 51, 14, 3);

  ctx.fillStyle = "#F5811F"; // carotte
  ctx.beginPath();
  ctx.moveTo(x, base - 37);
  ctx.lineTo(x - 11, base - 34);
  ctx.lineTo(x, base - 34);
  ctx.fill();
}
