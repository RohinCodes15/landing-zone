import assert from "node:assert/strict";
import { test } from "node:test";
import ratings from "../../../../data/app/teams.json" with { type: "json" };
import { TEAMS } from "./teams.ts";

test("teams.json rates each of the 32 named teams once", () => {
  assert.equal(TEAMS.length, 32);
  assert.deepEqual(
    ratings.map(({ team }) => team).sort(),
    TEAMS.map(({ code }) => code).sort(),
  );
});

test("every team has a hex color", () => {
  for (const { code, color } of TEAMS) assert.match(color, /^#[0-9a-f]{6}$/, code);
});
