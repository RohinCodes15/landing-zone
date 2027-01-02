import details from "../../../../data/app/matchup_details.json";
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
  /** The edge on one kickoff. Times kicksPerGame, it gives the edge per game. */
  edgePerKick: number;
  /** The kicking team's kickoffs per game from its own 35. */
  kicksPerGame: number;
  runnerUp: LandingSpot;
  runnerUpGap: number;
};

/** Points given up by a standard touchback to the 35, and how often an end zone kick ends in a touchback. */
export const TOUCHBACK_POINTS = details.touchback_ep;
export const END_ZONE_TOUCHBACKS = `${Math.round(details.end_zone_touchback_rate * 100)}%`;

const kicksPerGame: Record<string, number> = details.kicks_per_game;

/** matchups.test.mjs checks that every spot is a known one, and that both files list the same matchups. */
export const MATCHUPS: readonly Matchup[] = rows.map((row, i) => ({
  kicking: row.kicking_team,
  opponent: row.opponent,
  target: row.best_landing_spot as LandingSpot,
  edge: row.points_per_game_gained,
  low: row.range_80[0],
  high: row.range_80[1],
  closeCall: row.close_call,
  edgePerKick: details.matchups[i].edge_per_kick,
  kicksPerGame: kicksPerGame[row.kicking_team],
  runnerUp: details.matchups[i].runner_up_spot as LandingSpot,
  runnerUpGap: details.matchups[i].runner_up_gap_per_kick,
}));

/** One scale for every range strip, in half points, so strips compare across pages. */
export const EDGE_SCALE = {
  low: Math.floor(Math.min(...MATCHUPS.map(({ low }) => low)) * 2) / 2,
  high: Math.ceil(Math.max(...MATCHUPS.map(({ high }) => high)) * 2) / 2,
};
