import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LANDING_SPOTS, landingSpot } from "./landing-spot.ts";

const CASES = [
  ["kicks 65 yards from SEA 35 to end zone, Touchback to the DEN 30.", "end_zone"],
  ["kicks 65 yards from MIA 35 to LV 0. 23-D.Laube pushed ob at 50 for 50 yards.", "end_zone"],
  ["kicks 68 yards from MIA 35 to LV -3. 23-D.Laube to LV 25 for 28 yards.", "end_zone"],
  ["kicks 55 yards from BUF 35 to DEN 10. 28-T.Badie MUFFS catch, ball out of bounds at DEN 11.", "deep"],
  ["kicks 54 yards from BUF 35 to DEN 11. 28-T.Badie to DEN 30 for 19 yards.", "middle"],
  ["kicks 45 yards from BUF 35 to DEN 20. 28-T.Badie to DEN 30 for 10 yards.", "middle"],
  ["kicks 39 yards from ARI 35 to ATL 26, short of landing zone. PENALTY on ARI.", "short"],
  ["kicks 22 yards from JAX 20 to JAX 42, ball declared dead.", "short"],
  ["kicks 15 yards from JAX 35 to 50. 9-A.Player to JAX 48 for 2 yards.", "short"],
  ["kicks 63 yards from TEN 35 to CLE 2, out of bounds. PENALTY on TEN.", "out_of_bounds"],
  ["kicks 65 yards from DAL 35 to landing zone to end zone, Touchback to the CLE 20.", null],
];

for (const [desc, expected] of CASES) {
  test(`${expected}: ${desc}`, () => assert.equal(landingSpot({ desc }), expected));
}

test("sample data covers every landing spot", () => {
  const url = new URL("./sample/kickoffs.json", import.meta.url);
  const spots = new Set(JSON.parse(readFileSync(url, "utf8")).map(landingSpot));
  assert.deepEqual(spots, new Set(LANDING_SPOTS));
});
