import assert from "node:assert/strict";
import { test } from "node:test";
import rows from "../../../../data/app/situations.json" with { type: "json" };

test("situations.json has every situation and legal target once", () => {
  const expected = ["behind", "close", "ahead"].flatMap((score) =>
    [1, 2, 3, 4].flatMap((quarter) =>
      ["indoors", "light_wind", "windy"].flatMap((conditions) =>
        ["end_zone", "deep", "middle"].map((spot) => [score, quarter, conditions, spot].join()),
      ),
    ),
  );
  assert.deepEqual(
    rows.map((row) => [row.score, row.quarter, row.conditions, row.landing_spot].join()).sort(),
    expected.sort(),
  );
});

test("an average is missing only where there were no kicks", () => {
  for (const row of rows) assert.equal(row.avg_opponent_start_ep === null, row.n === 0);
});
