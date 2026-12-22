// Reflets d'aurore boréale sur l'eau, en mode sombre. Dessinés en basse
// résolution puis agrandis : c'est flou de nature, et bien moins coûteux.

const SCALE = 1 / 8;
const REFRESH_MS = 100; // le mouvement est lent, inutile de le recalculer à chaque frame

const BANDS = [
  { y: 0.26, hue: 155, alpha: 0.2 },
  { y: 0.42, hue: 190, alpha: 0.15 },
  { y: 0.6, hue: 275, alpha: 0.14 },
];

let layer: HTMLCanvasElement | null = null;
let paintedAt = -Infinity;

function paint(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const step = 24;
  c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  c.clearRect(0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  BANDS.forEach(({ y, hue, alpha }, b) => {
    const half = h * 0.13;
    for (let x = 0; x < w; x += step) {
      const cy =
        h * y +
        Math.sin(x * 0.004 + t * 0.00022 + b * 2) * h * 0.09 +
        Math.sin(x * 0.011 - t * 0.0003) * 14;
      const k = alpha * (0.55 + 0.45 * Math.sin(x * 0.009 + t * 0.0005 + b));
      const g = c.createLinearGradient(0, cy - half, 0, cy + half);
      g.addColorStop(0, `hsla(${hue},90%,60%,0)`);
      g.addColorStop(0.5, `hsla(${hue},90%,60%,${k})`);
      g.addColorStop(1, `hsla(${hue + 30},90%,60%,0)`);
      c.fillStyle = g;
      c.fillRect(x, cy - half, step, half * 2);
    }
  });
}

export function drawAurora(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const lw = Math.max(1, Math.ceil(w * SCALE));
  const lh = Math.max(1, Math.ceil(h * SCALE));
  if (!layer) layer = document.createElement("canvas");
  if (layer.width !== lw || layer.height !== lh) {
    layer.width = lw;
    layer.height = lh;
    paintedAt = -Infinity;
  }
  if (t - paintedAt > REFRESH_MS) {
    paint(layer.getContext("2d")!, w, h, t);
    paintedAt = t;
  }
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(layer, 0, 0, w, h);
  ctx.restore();
}
