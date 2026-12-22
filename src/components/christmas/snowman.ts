import { fillEll } from "../duckDraw";
import { type Ctx, drawFluff, line, onBody, onHead, shape } from "./drawing";

function drawHolly(c: Ctx, x: number, y: number) {
  for (const s of [-1, 1]) {
    c.save();
    c.translate(x, y);
    c.rotate(s * 0.45);
    fillEll(c, s * 5, 0, 5.5, 2.9, "#1F8A4C");
    c.restore();
  }
  for (const [dx, dy] of [
    [-2, 1],
    [2, 1],
    [0, -2],
  ]) {
    fillEll(c, x + dx, y + dy, 2.2, 2.2, "#D42B36");
    fillEll(c, x + dx - 0.7, y + dy - 0.7, 0.7, 0.7, "#FFC2C2");
  }
}

// Écharpe rayée enroulée au cou, avec un pan qui tombe sur l'aile.
function drawScarf(c: Ctx, a: string, b: string) {
  const band = () => {
    c.moveTo(56, 66);
    c.quadraticCurveTo(76, 84, 107, 68);
  };
  line(c, "rgba(40,10,20,0.28)", 14, () => {
    c.moveTo(56, 68);
    c.quadraticCurveTo(76, 86, 107, 70);
  });
  c.save();
  c.translate(62, 72);
  c.rotate(0.32);
  shape(c, a, () => c.roundRect(-7, 0, 14, 34, 3));
  c.fillStyle = b;
  for (const y of [7, 18]) c.fillRect(-7, y, 14, 5);
  for (let i = 0; i < 4; i++)
    line(c, i % 2 ? b : a, 2.2, () => {
      c.moveTo(-5.2 + i * 3.5, 33);
      c.lineTo(-5.2 + i * 3.5, 39);
    });
  c.restore();
  line(c, a, 12, band);
  c.save();
  c.setLineDash([5, 8]);
  c.lineCap = "butt";
  c.strokeStyle = b;
  c.lineWidth = 12;
  c.beginPath();
  band();
  c.stroke();
  c.restore();
  line(c, "rgba(255,255,255,0.22)", 2, () => {
    c.moveTo(57, 62);
    c.quadraticCurveTo(77, 79, 105, 64);
  });
}

export function drawSnowmanBack(c: Ctx) {
  line(c, "#5A3A20", 3.6, () => {
    c.moveTo(24, 68);
    c.lineTo(3, 38);
    c.moveTo(9, 47);
    c.lineTo(1, 47);
    c.moveTo(8, 45);
    c.lineTo(12, 34);
  });
}

export function drawSnowmanDuck(c: Ctx) {
  // texture de neige tassée
  onBody(c, () => {
    for (let i = 0; i < 26; i++)
      fillEll(
        c,
        14 + ((i * 37) % 84),
        56 + ((i * 23) % 54),
        1.6,
        1.3,
        i % 2 ? "rgba(255,255,255,0.95)" : "rgba(150,180,215,0.4)",
      );
  });
  onHead(c, () => {
    for (let i = 0; i < 10; i++)
      fillEll(c, 55 + ((i * 17) % 42), 22 + ((i * 29) % 44), 1.4, 1.2, "rgba(150,180,215,0.35)");
  });
  drawFluff(c, [
    [13, 57, 5],
    [18, 62, 4.5],
  ]);
  fillEll(c, 88, 54, 6, 3.8, "rgba(255,130,150,0.42)");
  // sourire en charbon
  for (const [x, y] of [
    [81, 59],
    [85.5, 63.5],
    [91, 66.5],
    [97, 67.5],
  ])
    fillEll(c, x, y, 1.9, 1.9, "#22252C");
  // carotte par-dessus le bec
  const g = c.createLinearGradient(0, 44, 0, 62);
  g.addColorStop(0, "#FFA24A");
  g.addColorStop(0.6, "#F07A1A");
  g.addColorStop(1, "#C4540A");
  fillEll(c, 104, 53, 4, 8.6, "#B94E08");
  shape(c, g, () => {
    c.moveTo(103, 44.6);
    c.quadraticCurveTo(116, 45, 129.5, 54.5);
    c.quadraticCurveTo(116, 60.5, 103, 61.4);
    c.quadraticCurveTo(98, 53, 103, 44.6);
  });
  line(c, "rgba(130,50,0,0.5)", 1.4, () => {
    c.moveTo(107, 47.5);
    c.lineTo(108.5, 51.5);
    c.moveTo(114, 58);
    c.lineTo(113.5, 54.8);
    c.moveTo(118, 49.5);
    c.lineTo(118.8, 52.5);
  });
  // gros oeil en charbon
  fillEll(c, 95, 37.5, 6, 6.4, "#22252C");
  fillEll(c, 93, 35, 2.1, 2.1, "#FFFFFF");
  drawScarf(c, "#D42B36", "#F8F4EA");
  for (const [x, y] of [
    [90, 87],
    [90.5, 98],
  ]) {
    fillEll(c, x, y + 0.8, 3.7, 3.7, "rgba(80,110,150,0.4)");
    fillEll(c, x, y, 3.3, 3.3, "#22252C");
    fillEll(c, x - 1, y - 1.1, 1, 0.9, "rgba(255,255,255,0.6)");
  }
  // haut-de-forme penché
  c.save();
  c.translate(78, 15);
  c.rotate(-0.13);
  const h = c.createLinearGradient(-22, 0, 22, 0);
  h.addColorStop(0, "#3C424E");
  h.addColorStop(0.35, "#2A2E37");
  h.addColorStop(1, "#14161B");
  fillEll(c, 0, 1.5, 33, 7.4, "#0D0F13");
  fillEll(c, 0, 0, 33, 7, h);
  shape(c, h, () => {
    c.moveTo(-20, 0);
    c.lineTo(-22, -39);
    c.quadraticCurveTo(0, -46, 22, -39);
    c.lineTo(20, 0);
    c.quadraticCurveTo(0, 7, -20, 0);
  });
  shape(c, "#D42B36", () => {
    c.moveTo(-20.5, -11);
    c.quadraticCurveTo(0, -5, 20.5, -11);
    c.lineTo(20, -1);
    c.quadraticCurveTo(0, 6, -20, -1);
  });
  drawHolly(c, 9, -5);
  drawFluff(c, [
    [-14, -40, 3.6],
    [-7, -42, 4.4],
    [1, -42.6, 4.6],
    [9, -42, 4],
  ]);
  drawFluff(c, [
    [-27, -1.5, 3],
    [-22, -2.6, 3.2],
  ]);
  c.restore();
}

export function drawSnowmanFlakes(c: Ctx, t: number) {
  for (let i = 0; i < 9; i++) {
    const p = (t * 0.00016 + i * 0.137) % 1,
      x = 62 + Math.sin(i * 2.4) * 70 + Math.sin(t * 0.0014 + i) * 6,
      y = -38 + p * 160,
      r = 3.2 + (i % 3) * 1.2;
    c.save();
    c.translate(x, y);
    c.rotate(t * 0.0006 + i);
    c.globalAlpha = Math.sin(p * Math.PI) * 0.95;
    line(c, "#FFFFFF", 1.3, () => {
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        c.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
    });
    c.restore();
  }
}
