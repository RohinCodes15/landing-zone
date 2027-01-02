import data from "../../../../data/app/situations.json";
import type { LandingSpot } from "./landing-spot";

export type Situation = { score: string; quarter: string; weather: string };

/** Must match the 20 kicks behind low_sample in pipeline/export_app.py. situations.test.mjs checks it. */
const LOW_SAMPLE = 20;

/** Missing when no kick in 2025 or 2026 came in this situation. */
export function situationResult({ score, quarter, weather }: Situation) {
  const row = data.situations.find(
    (each) => each.score_difference === score && String(each.quarter) === quarter && each.weather === weather,
  );
  if (!row) return undefined;
  const spots = row.landing_spots.map(({ landing_spot, n, estimated_opponent_start_ep }) => ({
      spot: landing_spot as LandingSpot,
      opponentPoints: estimated_opponent_start_ep,
      kicks: n,
      lowSample: n < LOW_SAMPLE,
    }));
  const solid = spots.filter(({ lowSample }) => !lowSample).toSorted((a, b) => a.opponentPoints - b.opponentPoints);
  return {
    /** The lowest estimate among spots with enough kicks. Missing when fewer than two have enough to compare. */
    best: solid.length > 1 ? solid[0].spot : undefined,
    spots,
  };
}
