import rows from "../../../../data/app/situations.json";
import type { LandingSpot } from "./landing-spot";

export type SituationScore = "behind" | "close" | "ahead";
export type Quarter = "1" | "2" | "3" | "4";
export type Conditions = "indoors" | "light_wind" | "windy";
export type Situation = { score: SituationScore; quarter: Quarter; conditions: Conditions };

/** League averages from 2025 and 2026 by situation. situations.test.mjs checks that every one is there. */
export const situationValues = ({ score, quarter, conditions }: Situation) =>
  rows
    .filter((row) => row.score === score && String(row.quarter) === quarter && row.conditions === conditions)
    .map((row) => ({
      spot: row.landing_spot as LandingSpot,
      /** Missing when no kick landed there in this situation. */
      opponentPoints: row.avg_opponent_start_ep,
      kicks: row.n,
      lowSample: row.low_sample,
    }));
