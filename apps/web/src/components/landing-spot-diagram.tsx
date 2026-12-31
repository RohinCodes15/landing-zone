import { DEEP_EDGE, LANDING_SPOTS, LANDING_ZONE_EDGE, landingSpot } from "@/lib/landing-spot";
import type { LandingSpot } from "@/lib/landing-spot";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import type { Kickoff } from "@/lib/sample";

const WIDTH = 600;
const HEIGHT = 300;
const SIDELINE = 50;
const YARD = 10;
const MIDFIELD = 50;
const YARD_LINES = [40, 30, 20, 10, 0];

/** The kick travels left to right, from midfield to the back of the end zone. */
const xAt = (yardLine: number) => (MIDFIELD - yardLine) * YARD;

const ZONES = [
  { from: LANDING_ZONE_EDGE, to: DEEP_EDGE, className: "fill-emerald-500/25" },
  { from: DEEP_EDGE, to: 0, className: "fill-emerald-500/50" },
  { from: 0, to: -10, className: "fill-current/15" },
];

const MARKERS: Record<LandingSpot, { x: number; y: number }> = {
  end_zone: { x: xAt(-5), y: 160 },
  deep: { x: xAt(5), y: 160 },
  middle: { x: xAt(15), y: 160 },
  short: { x: xAt(35), y: 160 },
  out_of_bounds: { x: xAt(15), y: SIDELINE / 2 },
};

export function LandingSpotDiagram({ kickoffs }: { kickoffs: readonly Kickoff[] }) {
  const spots = kickoffs.map(landingSpot);

  return (
    <figure className="mt-8 max-w-3xl">
      <figcaption>
        <h2 className="text-lg font-semibold">Where a kickoff can land</h2>
        <p className="mt-1 text-sm">
          Counts come from {kickoffs.length} sample plays picked to show every spot, not how often
          each one happens.
        </p>
      </figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Football field from midfield to the receiving team's end zone, with five numbered landing spots listed below."
        className="mt-4 w-full"
      >
        {ZONES.map(({ from, to, className }) => (
          <rect
            key={from}
            x={xAt(from)}
            y={SIDELINE}
            width={(from - to) * YARD}
            height={HEIGHT - SIDELINE - 1}
            className={className}
          />
        ))}
        <rect
          x={1}
          y={SIDELINE}
          width={WIDTH - 2}
          height={HEIGHT - SIDELINE - 1}
          className="fill-none stroke-current"
          strokeWidth={2}
        />
        {YARD_LINES.map((yardLine) => (
          <g key={yardLine}>
            <line
              x1={xAt(yardLine)}
              x2={xAt(yardLine)}
              y1={SIDELINE}
              y2={HEIGHT - 1}
              className="stroke-current"
              strokeWidth={yardLine === 0 ? 3 : 1}
              strokeOpacity={yardLine === 0 ? 1 : 0.4}
            />
            <text x={xAt(yardLine) - 6} y={HEIGHT - 12} textAnchor="end" fontSize={20} className="fill-current">
              {yardLine === 0 ? "Goal" : yardLine}
            </text>
          </g>
        ))}
        {LANDING_SPOTS.map((spot, index) => (
          <g key={spot}>
            <circle cx={MARKERS[spot].x} cy={MARKERS[spot].y} r={20} className="fill-foreground" />
            <text
              x={MARKERS[spot].x}
              y={MARKERS[spot].y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={24}
              fontWeight={700}
              className="fill-background"
            >
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
      <ol className="mt-4 list-inside list-decimal divide-y divide-current/15">
        {LANDING_SPOTS.map((spot) => {
          const count = spots.filter((s) => s === spot).length;
          return (
            <li key={spot} className="py-2">
              {LANDING_SPOT_LABELS[spot]}
              <span className="float-right tabular-nums">
                {count} {count === 1 ? "kick" : "kicks"}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
