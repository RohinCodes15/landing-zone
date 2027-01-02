import assert from "node:assert/strict";
import { test } from "node:test";
import data from "../../../../data/app/returners.json" with { type: "json" };
import { TEAMS } from "./teams.ts";

test("returners.json names one returner for each of the 32 teams", () => {
  assert.deepEqual(
    data.returners.map(({ team }) => team).sort(),
    TEAMS.map(({ code }) => code).sort(),
  );
  for (const row of data.returners) assert.ok(row.returner_name && row.returns > 0, row.team);
});
