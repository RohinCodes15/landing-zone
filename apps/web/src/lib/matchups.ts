import rows from "../../../../data/app/matchups.json";
import type { LandingSpot } from "./landing-spot";

/**
 * Points are saved per game compared with a touchback to the 35, from 2026 kickoffs.
 * The range runs from the 10th to the 90th percentile.
 */
export type Matchup = {
  kicking: string;
  opponent: string;
  target: LandingSpot;
  edge: number;
  low: number;
  high: number;
  closeCall: boolean;
};

/** matchups.test.mjs checks that every spot is a known one. */
export const MATCHUPS: readonly Matchup[] = rows.map((row) => ({
  kicking: row.kicking_team,
  opponent: row.opponent,
  target: row.best_landing_spot as LandingSpot,
  edge: row.points_per_game_gained,
  low: row.range_80[0],
  high: row.range_80[1],
  closeCall: row.close_call,
}));

/** One scale for every range strip, in half points, so strips compare across pages. */
export const EDGE_SCALE = {
  low: Math.floor(Math.min(...MATCHUPS.map(({ low }) => low)) * 2) / 2,
  high: Math.ceil(Math.max(...MATCHUPS.map(({ high }) => high)) * 2) / 2,
};
