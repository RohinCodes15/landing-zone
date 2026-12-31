import { Strip } from "@/components/yard-strip";
import { EDGE_SCALE } from "@/lib/matchups";
import type { Matchup } from "@/lib/matchups";

const RANGE_STEP = 0.5;

/** The solid line is a touchback, with a hash mark every half point. */
export function RangeStrip({ edge, low, high }: Pick<Matchup, "edge" | "low" | "high">) {
  return (
    <Strip low={EDGE_SCALE.low} high={EDGE_SCALE.high} step={RANGE_STEP}>
      <rect x={low} y={7} width={high - low} height={6} className="fill-current/40" />
      <path
        d={`M${edge} 3V17`}
        vectorEffect="non-scaling-stroke"
        strokeWidth={5}
        className="stroke-emerald-600"
      />
    </Strip>
  );
}
