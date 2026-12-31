import ratings from "../../../../data/app/teams.json";
import { teamName } from "./teams";

/** Yards per return compared with an average team. Higher is better in both. */
export type TeamRating = {
  code: string;
  name: string;
  returnStrength: number;
  coverage: number;
};

export function loadTeamRatings(): readonly TeamRating[] {
  return ratings.map(({ team, return_strength, coverage_strength }) => ({
    code: team,
    name: teamName(team),
    returnStrength: return_strength,
    coverage: coverage_strength,
  }));
}

/** Whole yards either side of average that fit every rating, so all strips share one scale. */
export const ratingReach = (teams: readonly TeamRating[]) =>
  Math.ceil(Math.max(...teams.flatMap((team) => [Math.abs(team.returnStrength), Math.abs(team.coverage)])));
