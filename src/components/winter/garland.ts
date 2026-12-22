import { drawBulb, LIGHT_COLORS, twinkle } from "./lights";

const SAG = 30;
const BULBS_PER_SPAN = 7;

// Guirlande suspendue en haut de l'écran, en festons d'environ 210 px.
export function drawGarland(ctx: CanvasRenderingContext2D, w: number, t: number, dark: boolean) {
  const spans = Math.max(3, Math.round(w / 210));
  const span = w / spans;
  const wire = dark ? "#0C2A22" : "#1D5B41";

  for (let s = 0; s < spans; s++) {
    const x0 = s * span;
    const sway = Math.sin(t * 0.0009 + s) * 1.6;
    const yAt = (u: number) => 6 + 4 * SAG * u * (1 - u) + sway * Math.sin(u * Math.PI);

    ctx.strokeStyle = wire;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) ctx.lineTo(x0 + (i / 20) * span, yAt(i / 20));
    ctx.stroke();

    for (let i = 0; i < BULBS_PER_SPAN; i++) {
      const n = s * BULBS_PER_SPAN + i;
      const u = (i + 0.5) / BULBS_PER_SPAN;
      const x = x0 + u * span;
      const y = yAt(u);
      ctx.fillStyle = wire;
      ctx.fillRect(x - 1.8, y, 3.6, 4);
      drawBulb(ctx, x, y + 8, 4.4, LIGHT_COLORS[n % LIGHT_COLORS.length], twinkle(t, n), dark);
    }
  }
}
