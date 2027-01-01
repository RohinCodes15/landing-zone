import ratings from "../../../../data/app/teams.json";
import { teamName } from "./teams";

/** Yards per return compared with an average team. Higher is better in both. */
export type TeamRating = {
  code: string;
  name: string;
  returnStrength: number;
  coverage: number;
  /** Returned kickoffs only, not every kickoff. */
  returnCount: number;
  coverageCount: number;
};

export function loadTeamRatings(): readonly TeamRating[] {
  return ratings.map(({ team, return_strength, coverage_strength, return_n, coverage_n }) => ({
    code: team,
    name: teamName(team),
    returnStrength: return_strength,
    coverage: coverage_strength,
    returnCount: return_n,
    coverageCount: coverage_n,
  }));
}

/** Whole yards either side of average that fit every rating, so all strips share one scale. */
export const ratingReach = (teams: readonly TeamRating[]) =>
  Math.ceil(Math.max(...teams.flatMap((team) => [Math.abs(team.returnStrength), Math.abs(team.coverage)])));
