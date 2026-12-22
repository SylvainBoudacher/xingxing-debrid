import type { LilyPad } from "../lilyPad";

// Plaque de glace : elle prend la place d'un nénuphar et en garde la physique,
// les canards la poussent de la même façon.
export function drawFloe(ctx: CanvasRenderingContext2D, p: LilyPad, t: number, dark: boolean) {
  const seed = p.fx * 40;
  const wobble = Math.sin(t * 0.0014 + seed) * 0.03;
  const bob = Math.sin(t * 0.0018 + seed) * 1.2;
  const pts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + p.rot + wobble;
    const r = p.r * (0.86 + 0.2 * Math.sin(i * 2.4 + seed));
    return [Math.cos(a) * r, Math.sin(a) * r * 0.8];
  });
  const outline = (k: number) => {
    ctx.beginPath();
    for (const [x, y] of pts) ctx.lineTo(x * k, y * k);
    ctx.closePath();
  };

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = 5; // le trait arrondit les angles du polygone
  ctx.translate(p.x, p.y + bob);

  ctx.save();
  ctx.translate(0, 10);
  ctx.fillStyle = "rgba(0,20,60,0.16)";
  outline(1.03);
  ctx.fill();
  ctx.translate(0, -4);
  ctx.fillStyle = ctx.strokeStyle = dark ? "#3E6FA6" : "#79B8DE"; // tranche
  outline(0.97);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const top = ctx.createLinearGradient(-p.r, -p.r, p.r, p.r);
  top.addColorStop(0, dark ? "#B9D6F5" : "#F6FDFF");
  top.addColorStop(1, dark ? "#7BA6D6" : "#BFE4F6");
  ctx.fillStyle = ctx.strokeStyle = top;
  outline(0.97);
  ctx.fill();
  ctx.stroke();

  // fissures
  ctx.strokeStyle = dark ? "rgba(40,80,130,0.4)" : "rgba(90,160,205,0.5)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(pts[1][0] * 0.9, pts[1][1] * 0.9);
  ctx.lineTo(p.r * 0.12, p.r * 0.05);
  ctx.lineTo(pts[5][0] * 0.8, pts[5][1] * 0.8);
  ctx.moveTo(p.r * 0.12, p.r * 0.05);
  ctx.lineTo(pts[8][0] * 0.7, pts[8][1] * 0.7);
  ctx.stroke();

  // petit tas de neige
  ctx.fillStyle = dark ? "#D3E1F6" : "#FFFFFF";
  const sx = pts[4][0] * 0.35;
  const sy = pts[4][1] * 0.35;
  for (const [ox, oy, r] of [
    [0, 0, 0.3],
    [0.22, 0.05, 0.22],
    [-0.2, 0.07, 0.2],
  ]) {
    ctx.beginPath();
    ctx.ellipse(sx + ox * p.r, sy + oy * p.r, r * p.r, r * p.r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
