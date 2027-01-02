import assert from "node:assert/strict";
import { test } from "node:test";
import data from "../../../../data/app/situations.json" with { type: "json" };

const { situations } = data;
const SCORES = ["trailing_8_plus", "trailing_1_to_7", "tied", "leading_1_to_7", "leading_8_plus"];
const WEATHER = ["dome", "wind_under_15_mph", "wind_15_plus_mph", "wind_unknown"];

test("every situation is one the panel offers, and appears once", () => {
  for (const row of situations) {
    assert.ok(SCORES.includes(row.score_difference), row.score_difference);
    assert.ok([1, 2, 3, 4, 5].includes(row.quarter), String(row.quarter));
    assert.ok(WEATHER.includes(row.weather), row.weather);
  }
  const keys = situations.map((row) => [row.score_difference, row.quarter, row.weather].join());
  assert.equal(new Set(keys).size, keys.length);
});

test("the best spot has the lowest estimate of the three legal targets", () => {
  for (const { best_landing_spot, landing_spots } of situations) {
    assert.deepEqual(landing_spots.map((row) => row.landing_spot), ["end_zone", "deep", "middle"]);
    const lowest = Math.min(...landing_spots.map((row) => row.estimated_opponent_start_ep));
    assert.equal(landing_spots.find((row) => row.landing_spot === best_landing_spot).estimated_opponent_start_ep, lowest);
  }
});

test("a small sample means under 20 kicks", () => {
  for (const { low_sample, landing_spots } of situations) {
    assert.equal(low_sample, landing_spots.some((row) => row.n < 20));
  }
});
