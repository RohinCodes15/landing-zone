import ratings from "../../../../data/app/teams.json";
import { TEAMS } from "./teams";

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
    name: TEAMS.find(({ code }) => code === team)?.name ?? team,
    returnStrength: return_strength,
    coverage: coverage_strength,
  }));
}
