import rows from "../../../../data/app/depth_curve.json";
import type { LandingSpot } from "./landing-spot";

export type SpotValue = {
  spot: LandingSpot;
  /** Average expected points for the receiving team at the start of its drive. */
  opponentPoints: number;
  /** The middle 80% of averages when whole games are resampled. */
  low: number;
  high: number;
  kicks: number;
  lowSample: boolean;
};

export const SEASONS = ["all", "2024", "2025", "2026"] as const;
export type Season = (typeof SEASONS)[number];

/** depth-curve.test.mjs checks that every landing spot appears once, with every season. */
export const depthCurve = (season: Season): readonly SpotValue[] =>
  rows.map((row) => {
    const values = season === "all" ? row : row.seasons[season];
    return {
      spot: row.landing_spot as LandingSpot,
      opponentPoints: values.avg_opponent_start_ep,
      low: values.range_80[0],
      high: values.range_80[1],
      kicks: values.n,
      lowSample: values.low_sample,
    };
  });
