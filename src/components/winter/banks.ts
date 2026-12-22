// Berges enneigées et glace de rive : un calque statique, reconstruit seulement
// au redimensionnement ou au changement de thème.

type Ctx = CanvasRenderingContext2D;

// Largeur de la rive qui porte l'étal, la parade, le Canardex et la machine à sous.
const SHORE = 350;

function smooth(a: number, b: number, v: number): number {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

function noise(v: number, seed: number): number {
  return (
    Math.sin(v * 0.021 + seed) * 0.5 +
    Math.sin(v * 0.047 + seed * 2.3) * 0.3 +
    Math.sin(v * 0.011 + seed * 4.1) * 0.4
  );
}

// Deux bords voisins s'évasent en approchant de leur coin, qui s'arrondit sans
// raccord visible.
const flare = (d: number) => 36 * Math.exp(-Math.max(d - 12, 0) / 20);

// Épaisseur de neige le long de chaque bord. En bas à droite elle reste mince
// et sans évasement : le siphon s'y trouve.
const depth = {
  top: (x: number, w: number) => 15 + noise(x, 1) * 7 + flare(x) + flare(w - x),
  left: (y: number, h: number) => 13 + noise(y, 2.4) * 6 + flare(y) + flare(h - 92 - y),
  right: (y: number, h: number) => 12 + noise(y, 5.2) * 6 + flare(y) + flare(h - y) * 0.5,
  bottom: (x: number, w: number) =>
    12 +
    noise(x, 7.7) * 5 * (1 - smooth(w - 220, w - 120, x)) +
    84 * (1 - smooth(SHORE - 50, SHORE + 70, x)) +
    flare(x),
};

function fillBanks(c: Ctx, w: number, h: number, extra: number, fill: string | CanvasGradient) {
  // edge suit la limite neige/eau, corners referme la bande sur le bord de l'écran
  const band = (length: number, edge: (i: number) => [number, number], corners: number[][]) => {
    c.beginPath();
    for (let i = 0; i < length; i += 6) c.lineTo(...edge(i));
    c.lineTo(...edge(length));
    for (const [x, y] of corners) c.lineTo(x, y);
    c.closePath();
    c.fill();
  };
  c.fillStyle = fill;
  band(w, (x) => [x, depth.top(x, w) + extra], [
    [w, 0],
    [0, 0],
  ]);
  band(w, (x) => [x, h - depth.bottom(x, w) - extra], [
    [w, h],
    [0, h],
  ]);
  band(h, (y) => [depth.left(y, h) + extra, y], [
    [0, h],
    [0, 0],
  ]);
  band(h, (y) => [w - depth.right(y, h) - extra, y], [
    [w, h],
    [w, 0],
  ]);
}

function makeLayer(w: number, h: number, dpr: number): [HTMLCanvasElement, Ctx] {
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.floor(w * dpr));
  cv.height = Math.max(1, Math.floor(h * dpr));
  const c = cv.getContext("2d")!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [cv, c];
}

function coolWater(c: Ctx, w: number, h: number, dark: boolean) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, dark ? "rgba(28,52,96,0.45)" : "rgba(176,220,236,0.42)");
  g.addColorStop(1, dark ? "rgba(6,16,46,0.45)" : "rgba(58,120,176,0.42)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

// Glace mince prise contre la rive. Les bandes se chevauchent : elles passent
// par un calque opaque pour que la transparence reste uniforme.
function shoreIce(c: Ctx, w: number, h: number, dpr: number, dark: boolean) {
  for (const [extra, alpha] of [
    [30, 0.16],
    [17, 0.26],
  ]) {
    const [ice, ic] = makeLayer(w, h, dpr);
    fillBanks(ic, w, h, extra, dark ? "#9CC4F0" : "#F2FBFF");
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(ice, 0, 0, w, h);
    c.restore();
  }
}

// Creux et paillettes sur la rive du bas.
function shoreDetails(c: Ctx, h: number, dark: boolean) {
  for (let i = 0; i < 46; i++) {
    const x = (i * 73.3) % (SHORE - 10);
    const y = h - 8 - ((i * 37.7) % 74);
    const glint = i % 3 === 0;
    c.fillStyle = glint
      ? "rgba(255,255,255,0.8)"
      : dark
        ? "rgba(70,95,145,0.22)"
        : "rgba(140,180,215,0.28)";
    c.beginPath();
    c.ellipse(x, y, glint ? 1.1 : 5, glint ? 1.1 : 1.5, 0, 0, Math.PI * 2);
    c.fill();
  }
}

export function buildBanks(w: number, h: number, dpr: number, dark: boolean): HTMLCanvasElement {
  const [cv, c] = makeLayer(w, h, dpr);
  coolWater(c, w, h, dark);
  shoreIce(c, w, h, dpr, dark);
  fillBanks(c, w, h, 5, dark ? "#5C76A6" : "#A9C8E2"); // tranche de la neige
  const snow = c.createLinearGradient(0, 0, 0, h);
  snow.addColorStop(0, dark ? "#AFC2E2" : "#FFFFFF");
  snow.addColorStop(1, dark ? "#93A9D0" : "#EEF6FD");
  fillBanks(c, w, h, 0, snow);
  shoreDetails(c, h, dark);
  return cv;
}
