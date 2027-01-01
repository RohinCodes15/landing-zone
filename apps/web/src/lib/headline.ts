import summary from "../../../../data/app/summary.json";

const [before, after] = summary.rule_comparison.eras;
const percent = (rate: number) => `${Math.round(rate * 100)}%`;

/** Rates cover kicks from the 35 that reached a legal target, as summary.json defines them. */
export const HEADLINE = {
  before: percent(before.observed_touchback_rate),
  after: percent(after.observed_touchback_rate),
  oldSpot: before.standard_end_zone_touchback_yardline,
  newSpot: after.standard_end_zone_touchback_yardline,
};
