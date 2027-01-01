import assert from "node:assert/strict";
import { test } from "node:test";
import rows from "../../../../data/app/depth_curve.json" with { type: "json" };
import { LANDING_SPOTS } from "./landing-spot.ts";

test("depth_curve.json covers every landing spot once, in diagram order", () => {
  assert.deepEqual(rows.map((row) => row.landing_spot), [...LANDING_SPOTS]);
});

test("every landing spot has all three seasons and an average inside its range", () => {
  for (const row of rows) {
    assert.deepEqual(Object.keys(row.seasons), ["2024", "2025", "2026"]);
    for (const { avg_opponent_start_ep: average, range_80: [low, high] } of [row, ...Object.values(row.seasons)]) {
      assert.ok(low <= average && average <= high, row.landing_spot);
    }
  }
});
