import { SH, SPRITE_PAD, SW } from "../duckSprite";
import type { Effect } from "../duckTypes";
import type { Ctx } from "./drawing";
import { drawElfSparkles } from "./elf";
import { drawFirLights, drawFirStarGlow } from "./fir";
import { drawReindeerGlow } from "./reindeer";
import { drawSnowmanFlakes } from "./snowman";

// Animations des canards de Noël. Le contexte est déjà centré, incliné et
// retourné comme le sprite : on y retrouve ses coordonnées d'origine.
function inSpriteSpace(ctx: Ctx, dw: number, dh: number, paint: () => void) {
  ctx.save();
  ctx.scale(dw / SW, dh / SH);
  ctx.translate(-SW / 2, SPRITE_PAD - SH / 2);
  paint();
  ctx.restore();
}

export function drawChristmasBack(
  ctx: Ctx,
  effect: Effect | undefined,
  dw: number,
  dh: number,
  t: number,
) {
  if (effect === "fir") inSpriteSpace(ctx, dw, dh, () => drawFirStarGlow(ctx, t));
}

export function drawChristmasFront(
  ctx: Ctx,
  effect: Effect | undefined,
  dw: number,
  dh: number,
  t: number,
  dark: boolean,
) {
  if (effect === "reindeer") inSpriteSpace(ctx, dw, dh, () => drawReindeerGlow(ctx, t, dark));
  else if (effect === "snowman") inSpriteSpace(ctx, dw, dh, () => drawSnowmanFlakes(ctx, t));
  else if (effect === "elf") inSpriteSpace(ctx, dw, dh, () => drawElfSparkles(ctx, t));
  else if (effect === "fir") inSpriteSpace(ctx, dw, dh, () => drawFirLights(ctx, t, dark));
}
