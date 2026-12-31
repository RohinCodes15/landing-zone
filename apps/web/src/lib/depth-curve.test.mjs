import assert from "node:assert/strict";
import { test } from "node:test";
import rows from "../../../../data/app/depth_curve.json" with { type: "json" };
import { LANDING_SPOTS } from "./landing-spot.ts";

test("depth_curve.json covers every landing spot once, in diagram order", () => {
  assert.deepEqual(rows.map((row) => row.landing_spot), [...LANDING_SPOTS]);
});
