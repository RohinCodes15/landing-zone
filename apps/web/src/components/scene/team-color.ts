import { Color } from "three";

const LEAST_LIGHTNESS = 0.5;

/** Keeps a team's hue but lifts dark colors, which would vanish against a night field. */
export function readable(hex: string) {
  const color = new Color(hex);
  const hsl = color.getHSL({ h: 0, s: 0, l: 0 });
  if (hsl.l < LEAST_LIGHTNESS) color.setHSL(hsl.h, hsl.s, LEAST_LIGHTNESS);
  return `#${color.getHexString()}`;
}
