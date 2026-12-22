// Ampoules partagées par la guirlande et le sapin.

export const LIGHT_COLORS = ["#FF4D4D", "#FFC83D", "#4ADE80", "#5BB8FF", "#FF7AC6"];

const GLOW_SIZE = 64;
const glows = new Map<string, HTMLCanvasElement>();

// Halo cuit une fois par teinte : une cinquantaine d'ampoules par frame, c'est
// autant de dégradés radiaux en moins.
function glowSprite(color: string, alpha: string): HTMLCanvasElement {
  const key = color + alpha;
  const cached = glows.get(key);
  if (cached) return cached;
  const cv = document.createElement("canvas");
  cv.width = GLOW_SIZE;
  cv.height = GLOW_SIZE;
  const c = cv.getContext("2d")!;
  const r = GLOW_SIZE / 2;
  const g = c.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, color + alpha);
  g.addColorStop(1, `${color}00`);
  c.fillStyle = g;
  c.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE);
  glows.set(key, cv);
  return cv;
}

export function twinkle(t: number, i: number): number {
  const k = Math.max(0, Math.min(1, (Math.sin(t * 0.0022 + i * 2.1) + 0.4) / 0.9));
  return 0.35 + 0.65 * k * k * (3 - 2 * k);
}

export function drawBulb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  on: number,
  dark: boolean,
) {
  const glowR = r * (dark ? 6.5 : 4);
  ctx.globalAlpha = on;
  ctx.drawImage(glowSprite(color, dark ? "88" : "55"), x - glowR, y - glowR, glowR * 2, glowR * 2);
  ctx.globalAlpha = 0.5 + on * 0.5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.8, r * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.35, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}
