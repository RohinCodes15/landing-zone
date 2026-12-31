import assert from "node:assert/strict";
import { test } from "node:test";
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
