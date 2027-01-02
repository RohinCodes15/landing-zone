import data from "../../../../data/app/returners.json";

export const RETURNER_SEASON = data.season;

/** The player with the most kickoff returns for a team this season. returners.test.mjs checks every team has one. */
export function topReturner(team: string) {
  const row = data.returners.find((each) => each.team === team);
  if (!row) throw new Error(`No returner for ${team}`);
  return {
    name: row.returner_name,
    returns: row.returns,
    /** Yards from the receiving team's own goal line. */
    averageStart: row.avg_start_yardline,
    /** Points per return against the league average for kicks to the same spot. */
    pointsAdded: row.ep_added_per_return,
  };
}
