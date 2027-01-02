import assert from "node:assert/strict";
import { test } from "node:test";
import details from "../../../../data/app/matchup_details.json" with { type: "json" };
import rows from "../../../../data/app/matchups.json" with { type: "json" };
import { TEAMS } from "./teams.ts";

const TARGETS = ["middle", "deep", "end_zone"];

test("matchups.json covers every kicking team and opponent once", () => {
  const expected = TEAMS.flatMap(({ code: kicking }) =>
    TEAMS.filter(({ code }) => code !== kicking).map(({ code }) => `${kicking}-${code}`),
  );
  assert.deepEqual(
    rows.map((row) => `${row.kicking_team}-${row.opponent}`).sort(),
    expected.sort(),
  );
});

test("every matchup has a drawable target and an edge inside its range", () => {
  for (const row of rows) {
    const [low, high] = row.range_80;
    assert.ok(TARGETS.includes(row.best_landing_spot), row.best_landing_spot);
    assert.ok(low <= row.points_per_game_gained && row.points_per_game_gained <= high);
  }
});

test("matchup_details.json explains the same edges, in the same order", () => {
  assert.equal(details.matchups.length, rows.length);
  rows.forEach((row, i) => {
    const detail = details.matchups[i];
    assert.deepEqual([detail.kicking_team, detail.opponent], [row.kicking_team, row.opponent]);
    assert.ok(Math.abs(detail.edge_per_kick * details.kicks_per_game[row.kicking_team] - row.points_per_game_gained) < 1e-4);
    assert.ok(TARGETS.includes(detail.runner_up_spot) && detail.runner_up_spot !== row.best_landing_spot);
  });
});
