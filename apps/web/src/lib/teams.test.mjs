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
