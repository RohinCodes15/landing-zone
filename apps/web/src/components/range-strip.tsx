import { Strip } from "@/components/yard-strip";
import { EDGE_SCALE } from "@/lib/matchups";
import type { Matchup } from "@/lib/matchups";

const RANGE_STEP = 0.5;

/** The solid line is a touchback, with a hash mark every half point. */
export function RangeStrip({
  edge,
  low,
  high,
  numbered = false,
}: Pick<Matchup, "edge" | "low" | "high"> & { numbered?: boolean }) {
  const strip = (
    <Strip low={EDGE_SCALE.low} high={EDGE_SCALE.high} step={RANGE_STEP}>
      <rect x={low} y={7} width={high - low} height={6} className="fill-current/40" />
      <path
        d={`M${edge} 3V17`}
        vectorEffect="non-scaling-stroke"
        strokeWidth={5}
        className="stroke-lamp"
      />
    </Strip>
  );
  if (!numbered) return strip;
  const first = Math.ceil(EDGE_SCALE.low);
  const numbers = Array.from({ length: Math.floor(EDGE_SCALE.high) - first + 1 }, (_, i) => first + i);
  return (
    <>
      {strip}
      <div aria-hidden="true" className="relative mt-1 h-5 text-sm tabular-nums">
        {numbers.map((number) => (
          <span
            key={number}
            className="absolute -translate-x-1/2"
            style={{ left: `${((number - EDGE_SCALE.low) / (EDGE_SCALE.high - EDGE_SCALE.low)) * 100}%` }}
          >
            {number > 0 ? `+${number}` : number}
          </span>
        ))}
      </div>
    </>
  );
}
