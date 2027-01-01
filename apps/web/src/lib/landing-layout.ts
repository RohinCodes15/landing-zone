import type { Landing } from "./landings";
import { seededRandom } from "./random.ts";

export const END_ZONE_DEPTH = 10;
export const HALF_FIELD_WIDTH = 53.3 / 2;
/** Yard lines past this are rare mishits, drawn at the edge of the picture. */
export const FARTHEST_YARD = 50;

export type Dot = { x: number; yard: number };

/**
 * Turns kicks into dots. Depth is real where it was recorded. Kicks known only to reach the end zone
 * are spread over it, and every dot is spread across the field, because neither position is recorded.
 */
export function layOutLandings(landings: readonly Landing[]): Dot[] {
  const random = seededRandom(17);
  return landings.flatMap(({ spot, yard }) => {
    const [sideways, deep] = [random(), random()];
    if (spot === null) return [];
    const depth = yard ?? -deep * END_ZONE_DEPTH;
    const side = sideways < 0.5 ? -1 : 1;
    const x =
      spot === "out_of_bounds"
        ? side * (HALF_FIELD_WIDTH + 1.5 + deep * 3)
        : (sideways - 0.5) * 2 * (HALF_FIELD_WIDTH - 2);
    return [{ x, yard: Math.min(Math.max(depth, -END_ZONE_DEPTH), FARTHEST_YARD) }];
  });
}

/** How crowded each yard is from the back of the end zone out, smoothed and scaled so the peak is 1. */
export function landingDensity(dots: readonly Dot[], steps: number): number[] {
  const span = FARTHEST_YARD + END_ZONE_DEPTH;
  const spread = 1.2;
  const density = Array.from({ length: steps }, (_, step) => {
    const yard = ((step + 0.5) / steps) * span - END_ZONE_DEPTH;
    return dots.reduce((sum, dot) => sum + Math.exp(-(((dot.yard - yard) / spread) ** 2) / 2), 0);
  });
  const peak = Math.max(...density, 1);
  return density.map((value) => value / peak);
}
