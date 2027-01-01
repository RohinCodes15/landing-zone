import assert from "node:assert/strict";
import { test } from "node:test";
import { FARTHEST_YARD, HALF_FIELD_WIDTH, landingDensity, layOutLandings } from "./landing-layout.ts";

test("recorded depth is kept, unknown end zone depth stays in the end zone, unknown spots are dropped", () => {
  const dots = layOutLandings([
    { spot: "deep", yard: 4 },
    { spot: "end_zone", yard: null },
    { spot: null, yard: null },
    { spot: "out_of_bounds", yard: 12 },
    { spot: "short", yard: 60 },
  ]);
  assert.equal(dots.length, 4);
  assert.equal(dots[0].yard, 4);
  assert.ok(dots[1].yard <= 0 && dots[1].yard >= -10);
  assert.ok(Math.abs(dots[2].x) > HALF_FIELD_WIDTH);
  assert.equal(dots[3].yard, FARTHEST_YARD);
});

test("density peaks at 1 where the kicks are", () => {
  const density = landingDensity([{ x: 0, yard: 5 }, { x: 0, yard: 5 }, { x: 0, yard: 30 }], 60);
  assert.equal(Math.max(...density), 1);
  assert.equal(density.indexOf(1), 14);
});
