import { getAppPrefs } from "@/lib/appPrefs";
import { CHRISTMAS } from "@/lib/christmas";
import { drawAurora } from "./aurora";
import { buildBanks } from "./banks";
import { drawGarland } from "./garland";
import { drawSnowman, drawTree } from "./props";
import { drawSnow } from "./snow";

// Décor de Noël de la mare. PixelPool appelle ces trois passes dans l'ordre de
// peinture : sous les accessoires, sur la rive, puis au-dessus des canards.

let banks: HTMLCanvasElement | null = null;
let banksKey = "";

export function winterActive(): boolean {
  return CHRISTMAS && getAppPrefs().christmasDecor;
}

export function drawWinterUnder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  t: number,
  dark: boolean,
) {
  const key = `${w}x${h}@${dpr}:${dark}`;
  if (!banks || key !== banksKey) {
    banks = buildBanks(w, h, dpr, dark);
    banksKey = key;
  }
  if (dark) drawAurora(ctx, w, h, t);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(banks, 0, 0);
  ctx.restore();
}

export function drawWinterProps(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  dark: boolean,
) {
  drawTree(ctx, 290, h - 20, 96, t, dark);
  drawSnowman(ctx, w - 190, h - 10, dark);
}

export function drawWinterOver(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  dt: number,
  dark: boolean,
) {
  drawSnow(ctx, w, h, t, dt, dark);
  drawGarland(ctx, w, t, dark);
}
