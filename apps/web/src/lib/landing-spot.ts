export const LANDING_SPOTS = [
  "end_zone",
  "deep",
  "middle",
  "short",
  "out_of_bounds",
] as const;

export type LandingSpot = (typeof LANDING_SPOTS)[number];

/**
 * Receiving team's yard lines. The landing zone runs from the goal line to the 20.
 * Must match pipeline/build_depth_curve.py.
 */
export const LANDING_ZONE_EDGE = 20;
export const DEEP_EDGE = 10;
