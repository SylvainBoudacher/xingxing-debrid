import type { EffectFrame } from "./duckRewardEffects";

// Effets du Canard Père Noël : halo et étoiles, communs à la mare et à la
// vignette du Canardex, plus le convoi de cadeaux, réservé à la mare.

type Ctx = CanvasRenderingContext2D;

export function drawSantaHalo({ ctx, cx, cy, dw, t, phase }: EffectFrame) {
  const r = dw * 0.95;
  const g = ctx.createRadialGradient(cx, cy, dw * 0.1, cx, cy, r);
  g.addColorStop(0, `rgba(255,214,120,${0.3 + Math.sin(t * 0.002 + phase) * 0.06})`);
  g.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

// Poussière d'étoiles dorée et blanche qui descend autour de lui.
export function drawSantaStars({ ctx, cx, cy, dw, dh, t, phase }: EffectFrame) {
  for (let i = 0; i < 12; i++) {
    const p = (t * 0.00022 + i * 0.137 + phase) % 1;
    const a = i * 2.4 + phase;
    const x = cx + Math.cos(a) * dw * (0.4 + (i % 3) * 0.13) + Math.sin(t * 0.0012 + i) * dh * 0.03;
    const y = cy - dh * 0.55 + p * dh;
    const alpha = Math.max(
      0,
      Math.sin(p * Math.PI) * (0.55 + 0.45 * Math.sin(t * 0.006 + i * 1.9)),
    );
    const r = (i % 2 ? 0.026 : 0.034) * dh;
    ctx.fillStyle = i % 2 ? `rgba(255,255,255,${alpha})` : `rgba(255,214,90,${alpha})`;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const b = (k * Math.PI) / 4;
      const tip = k % 2 ? r * 0.3 : r;
      ctx.lineTo(x + Math.cos(b) * tip, y + Math.sin(b) * tip);
    }
    ctx.fill();
  }
}

const GIFTS = [
  { box: "#2FA866", ribbon: "#FFE08A" },
  { box: "#3B82F6", ribbon: "#FFFFFF" },
  { box: "#E0457B", ribbon: "#FFE08A" },
];

function drawGift(ctx: Ctx, x: number, y: number, s: number, i: number, rot: number) {
  const { box, ribbon } = GIFTS[i];
  ctx.fillStyle = "rgba(0,0,0,0.14)";
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.52, s * 0.62, s * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = box;
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s * 0.35, s, s * 0.85, s * 0.09);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)"; // ombre du couvercle
  ctx.fillRect(-s / 2, -s * 0.12, s, s * 0.07);
  ctx.fillStyle = box;
  ctx.beginPath();
  ctx.roundRect(-s * 0.57, -s * 0.42, s * 1.14, s * 0.3, s * 0.07);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(-s * 0.55, -s * 0.41, s * 1.1, s * 0.08);
  ctx.fillStyle = ribbon;
  ctx.fillRect(-s * 0.09, -s * 0.42, s * 0.18, s * 0.92);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * s * 0.17, -s * 0.53, s * 0.19, s * 0.11, side * -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

interface Point {
  x: number;
  y: number;
}

// Position du convoi de chaque canard, oubliée avec lui.
const trails = new WeakMap<object, Point[]>();

// Cadeaux tirés par une corde : chacun suit le précédent à distance fixe, ce
// qui les fait tourner derrière le canard au lieu de sauter d'un côté à l'autre.
export function drawSantaGifts(
  { ctx, cx, cy, dw, dh, t }: EffectFrame,
  duck: object,
  facing: number,
) {
  const s = dh * 0.2;
  const tail: Point = { x: cx - facing * dw * 0.3, y: cy + dh * 0.24 };
  let trail = trails.get(duck);
  if (!trail) {
    trail = GIFTS.map((_, i) => ({
      x: tail.x - facing * (dw * 0.5 + i * s * 1.55),
      y: tail.y,
    }));
    trails.set(duck, trail);
  }

  let lead = tail;
  trail.forEach((p, i) => {
    const max = i === 0 ? dw * 0.5 : s * 1.55;
    const dx = p.x - lead.x;
    const dy = p.y - lead.y;
    const dist = Math.hypot(dx, dy);
    if (dist > max) {
      p.x = lead.x + (dx / dist) * max;
      p.y = lead.y + (dy / dist) * max;
    }
    ctx.strokeStyle = "#8A5A2C";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(lead.x, lead.y);
    ctx.quadraticCurveTo((lead.x + p.x) / 2, (lead.y + p.y) / 2 + 5, p.x, p.y);
    ctx.stroke();
    lead = p;
  });

  trail
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => a.y - b.y)
    .forEach(({ x, y, i }) =>
      drawGift(
        ctx,
        x,
        y + Math.sin(t * 0.003 + i * 1.4) * 2,
        s,
        i,
        Math.sin(t * 0.002 + i * 2) * 0.09,
      ),
    );
}
