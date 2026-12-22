import { fillEll, tri } from "../duckDraw";
import { type Ctx, drawBell, drawStar, line, onBody, shape } from "./drawing";

export function drawElf(c: Ctx) {
  onBody(c, () => {
    c.fillStyle = "rgba(38,158,78,0.84)";
    c.fillRect(-5, 40, 120, 80);
    const g = c.createRadialGradient(32, 62, 2, 32, 62, 34);
    g.addColorStop(0, "rgba(190,255,200,0.5)");
    g.addColorStop(1, "rgba(190,255,200,0)");
    c.fillStyle = g;
    c.fillRect(0, 40, 80, 60);
    line(c, "#6A3B16", 8, () => {
      c.moveTo(36, 46);
      c.quadraticCurveTo(46, 84, 36, 118);
    });
  });
  shape(c, "#B7811A", () => c.roundRect(34, 78.5, 14, 14, 3));
  shape(c, "#FFD250", () => c.roundRect(34, 77.5, 14, 13, 3));
  shape(c, "#6A3B16", () => c.roundRect(38, 81, 6, 6, 1.5));
  drawBell(c, 10, 57, 4.6);
  // sucre d'orge tenu sous l'aile
  c.save();
  const hook = () => {
    c.moveTo(72, 112);
    c.lineTo(72, 92);
    c.bezierCurveTo(72, 80, 88, 80, 88, 92);
  };
  line(c, "rgba(0,40,10,0.35)", 8.5, hook);
  line(c, "#FFFFFF", 6.6, hook);
  c.setLineDash([4, 5]);
  c.lineCap = "butt";
  c.strokeStyle = "#E0263A";
  c.lineWidth = 6.6;
  c.beginPath();
  hook();
  c.stroke();
  c.restore();
  // col en pointes
  const pts: [number, number, number][] = [
    [58, 67, 0.35],
    [70, 73.5, 0.15],
    [83, 76, 0],
    [96, 73.5, -0.2],
    [106, 67.5, -0.4],
  ];
  pts.forEach(([x, y, a], i) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    tri(
      c,
      [
        [-8, -4],
        [8, -4],
        [0, 13.5],
      ],
      "rgba(0,30,10,0.25)",
    );
    tri(
      c,
      [
        [-7.6, -5],
        [7.6, -5],
        [0, 11.5],
      ],
      i % 2 ? "#F8F4EA" : "#D42B36",
    );
    drawBell(c, 0, 11.5, 2.7);
    c.restore();
  });
  line(c, "#B01F2A", 5, () => {
    c.moveTo(54, 63);
    c.quadraticCurveTo(78, 79, 109, 63);
  });
  // joue et oreille pointue
  fillEll(c, 91, 53.5, 5.6, 3.6, "rgba(255,110,90,0.5)");
  const ear = (s: number) => {
    c.moveTo(68, 34);
    c.quadraticCurveTo(52, 26 - s, 37 - s, 25 - s);
    c.quadraticCurveTo(45, 45, 66, 50 + s * 0.4);
  };
  shape(c, "#C98A00", () => ear(1.4));
  shape(c, "#FFCB22", () => ear(0));
  shape(c, "#F2A07A", () => {
    c.moveTo(64, 38);
    c.quadraticCurveTo(53, 32, 45, 30.5);
    c.quadraticCurveTo(51, 42, 63, 45);
  });
  // bonnet
  const g = c.createLinearGradient(50, -30, 96, 20);
  g.addColorStop(0, "#4CCB74");
  g.addColorStop(0.55, "#249A4C");
  g.addColorStop(1, "#136B32");
  shape(c, g, () => {
    c.moveTo(108, 19);
    c.bezierCurveTo(108, -6, 96, -24, 74, -30);
    c.bezierCurveTo(52, -36, 30, -26, 20, -6);
    c.bezierCurveTo(34, -14, 46, -13, 53, 2);
    c.quadraticCurveTo(55, 10, 54, 20);
  });
  c.save();
  c.beginPath();
  c.moveTo(108, 19);
  c.bezierCurveTo(108, -6, 96, -24, 74, -30);
  c.bezierCurveTo(52, -36, 30, -26, 20, -6);
  c.bezierCurveTo(34, -14, 46, -13, 53, 2);
  c.quadraticCurveTo(55, 10, 54, 20);
  c.clip();
  line(c, "rgba(224,38,58,0.95)", 5.5, () => {
    c.moveTo(47, 4);
    c.quadraticCurveTo(80, -14, 112, 2);
    c.moveTo(38, -8);
    c.quadraticCurveTo(56, -20, 66, -36);
  });
  c.restore();
  line(c, "rgba(0,50,15,0.35)", 1.8, () => {
    c.moveTo(53, 1);
    c.quadraticCurveTo(60, -9, 72, -9);
  });
  drawBell(c, 19, -3, 6);
  // revers en dents
  for (let i = 0; i < 6; i++) {
    const x = 56 + i * 9.8,
      y = 19 - Math.sin((i / 5) * Math.PI) * 4.5;
    tri(
      c,
      [
        [x - 6, y - 2],
        [x + 6, y - 2],
        [x, y + 8.5],
      ],
      "#B01F2A",
    );
  }
  line(c, "#D42B36", 8, () => {
    c.moveTo(54, 19);
    c.quadraticCurveTo(80, 7, 107, 19);
  });
  line(c, "rgba(255,255,255,0.3)", 1.6, () => {
    c.moveTo(55, 17);
    c.quadraticCurveTo(80, 5.4, 104, 16.4);
  });
}

// Scintillement des grelots.
export function drawElfSparkles(c: Ctx, t: number) {
  const pts = [
    [19, -3],
    [83, 88],
    [106, 76],
    [10, 57],
    [58, 78],
    [96, 86],
  ];
  pts.forEach(([x, y], i) => {
    const k = Math.max(0, Math.sin(t * 0.0032 + i * 2.1)) ** 4;
    if (k < 0.03) return;
    c.globalAlpha = k;
    drawStar(c, x - 1.5, y - 2, 9 * k, "#FFF6C8", 0.18, 4);
    c.globalAlpha = 1;
  });
}
