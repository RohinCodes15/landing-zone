import rows from "../../../../data/app/depth_curve.json";
import type { LandingSpot } from "./landing-spot";

export type SpotValue = {
  spot: LandingSpot;
  /** Average expected points for the receiving team at the start of its drive. */
  opponentPoints: number;
  kicks: number;
  lowSample: boolean;
};

/** depth-curve.test.mjs checks that every landing spot appears once. */
export const DEPTH_CURVE: readonly SpotValue[] = rows.map((row) => ({
  spot: row.landing_spot as LandingSpot,
  opponentPoints: row.avg_opponent_start_ep,
  kicks: row.n,
  lowSample: row.low_sample,
}));
