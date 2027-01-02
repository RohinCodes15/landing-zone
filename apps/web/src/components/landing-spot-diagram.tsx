import { DEEP_EDGE, LANDING_SPOTS, LANDING_ZONE_EDGE } from "@/lib/landing-spot";
import type { LandingSpot } from "@/lib/landing-spot";
import { SHORT_LABELS } from "@/lib/landing-spot-labels";

const WIDTH = 600;
const HEIGHT = 300;
const SIDELINE = 50;
const YARD = 10;
const MIDFIELD = 50;
const YARD_LINES = [40, 30, 20, 10, 0];

/** The kick travels left to right, from midfield to the back of the end zone. */
const xAt = (yardLine: number) => (MIDFIELD - yardLine) * YARD;

const FIELD_HEIGHT = HEIGHT - SIDELINE;

const REGIONS: Record<LandingSpot, { x: number; y: number; width: number; height: number; className: string }> = {
  end_zone: { x: xAt(0), y: SIDELINE, width: 10 * YARD, height: FIELD_HEIGHT, className: "fill-ice/30" },
  deep: { x: xAt(DEEP_EDGE), y: SIDELINE, width: DEEP_EDGE * YARD, height: FIELD_HEIGHT, className: "fill-ice/45" },
  middle: {
    x: xAt(LANDING_ZONE_EDGE),
    y: SIDELINE,
    width: (LANDING_ZONE_EDGE - DEEP_EDGE) * YARD,
    height: FIELD_HEIGHT,
    className: "fill-ice/20",
  },
  short: { x: 0, y: SIDELINE, width: xAt(LANDING_ZONE_EDGE), height: FIELD_HEIGHT, className: "fill-flare/20" },
  out_of_bounds: { x: 0, y: 0, width: WIDTH, height: SIDELINE, className: "fill-flare/30" },
};

/** The 2D field. Clicking a spot is a mouse shortcut for the radio buttons beside it. */
export function LandingSpotDiagram({
  selected,
  onSelect,
}: {
  selected?: LandingSpot;
  onSelect?: (spot: LandingSpot) => void;
}) {
  const chosen = selected && REGIONS[selected];
  return (
    <svg viewBox={`-2 -2 ${WIDTH + 4} ${HEIGHT + 4}`} aria-hidden="true" className="block w-full max-w-3xl">
      {LANDING_SPOTS.map((spot) => {
        const { x, y, width, height, className } = REGIONS[spot];
        return (
          <g key={spot} onClick={() => onSelect?.(spot)} className={onSelect && "cursor-pointer"}>
            <rect x={x} y={y} width={width} height={height} className={className} />
            <text x={x + width / 2} y={y + height / 2 + 6} textAnchor="middle" fontSize={17} className="fill-chalk font-semibold">
              {SHORT_LABELS[spot]}
            </text>
          </g>
        );
      })}
      {YARD_LINES.map((yardLine) => (
        <g key={yardLine} className="pointer-events-none">
          <line
            x1={xAt(yardLine)}
            x2={xAt(yardLine)}
            y1={SIDELINE}
            y2={HEIGHT}
            className="stroke-chalk"
            strokeWidth={yardLine === 0 ? 3 : 1}
            strokeOpacity={yardLine === 0 ? 1 : 0.5}
          />
          <text x={xAt(yardLine) - 6} y={HEIGHT - 10} textAnchor="end" fontSize={17} className="fill-chalk">
            {yardLine === 0 ? "Goal" : yardLine}
          </text>
        </g>
      ))}
      {chosen && <rect {...{ x: chosen.x, y: chosen.y, width: chosen.width, height: chosen.height }} className="pointer-events-none fill-none stroke-lamp" strokeWidth={4} />}
    </svg>
  );
}
