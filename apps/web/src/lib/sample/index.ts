import kickoffs from "./kickoffs.json";

/** One non-onside kickoff play, keyed by (game_id, play_id). Mirrors contracts/kickoffs.md. */
export type Kickoff = {
  game_id: string;
  play_id: number;
  season: number;
  week: number;
  kicking_team: string;
  receiving_team: string;
  kick_distance: number;
  return_yards: number;
  touchback: boolean;
  desc: string;
};

/** The return type makes the build fail if the JSON stops matching the contract. */
export function loadKickoffs(): readonly Kickoff[] {
  return kickoffs;
}
