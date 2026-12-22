// Flocons qui tombent et laissent un petit rond en touchant l'eau.

interface Flake {
  x: number;
  y: number;
  depth: number; // 0 loin, 1 près : règle la taille, la vitesse et l'opacité
  landY: number;
  phase: number;
}

interface Ring {
  x: number;
  y: number;
  life: number; // 1 -> 0
}

const MAX_FLAKES = 320;
const MAX_RINGS = 60;
const EDGE = 20; // pas de rond sur la neige des berges

const flakes: Flake[] = [];
const rings: Ring[] = [];

export function flakeCount(w: number, h: number): number {
  return Math.min(MAX_FLAKES, Math.round((w * h) / 9000));
}

const landingY = (h: number) => h * (0.15 + Math.random());

function updateFlakes(w: number, h: number, t: number, dt: number) {
  const target = flakeCount(w, h);
  while (flakes.length < target)
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      depth: Math.random(),
      landY: landingY(h),
      phase: Math.random() * Math.PI * 2,
    });
  flakes.length = target;

  const wind = Math.sin(t * 0.00013) * 14;
  for (const f of flakes) {
    f.y += (22 + f.depth * 46) * dt;
    f.x += (wind * (0.4 + f.depth) + Math.sin(t * 0.0011 + f.phase) * 12) * dt;
    if (f.x < -8) f.x = w + 6;
    else if (f.x > w + 8) f.x = -6;
    if (f.y <= f.landY && f.y <= h + 6) continue;
    const onWater = f.y < h - EDGE && f.x > EDGE && f.x < w - EDGE;
    if (onWater && rings.length < MAX_RINGS) rings.push({ x: f.x, y: f.y, life: 1 });
    f.x = Math.random() * w;
    f.y = -6;
    f.landY = landingY(h);
  }

  for (let i = rings.length - 1; i >= 0; i--) {
    rings[i].life -= dt * 1.3;
    if (rings[i].life <= 0) rings.splice(i, 1);
  }
}

export function drawSnow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  dt: number,
  dark: boolean,
) {
  updateFlakes(w, h, t, dt);
  ctx.lineWidth = 1;
  for (const r of rings) {
    const spread = 1 - r.life;
    ctx.strokeStyle = `rgba(255,255,255,${r.life * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, spread * 9 + 1, spread * 4.5 + 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const f of flakes) {
    ctx.fillStyle = `rgba(255,255,255,${(dark ? 0.35 : 0.55) + f.depth * 0.4})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 1.1 + f.depth * 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
