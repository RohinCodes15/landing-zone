"use client";

import { useState } from "react";
import { DEPTH_CURVE } from "@/lib/depth-curve";
import { count } from "@/lib/format";
import { DEEP_EDGE, LANDING_SPOTS, LANDING_ZONE_EDGE } from "@/lib/landing-spot";
import type { LandingSpot } from "@/lib/landing-spot";
import { LANDING_SPOT_DETAILS, LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";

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

const FIELD_HEIGHT = HEIGHT - SIDELINE;

/** The clickable area of the drawing for each spot. */
const REGIONS: Record<LandingSpot, { x: number; y: number; width: number; height: number }> = {
  end_zone: { x: xAt(0), y: SIDELINE, width: 10 * YARD, height: FIELD_HEIGHT },
  deep: { x: xAt(DEEP_EDGE), y: SIDELINE, width: DEEP_EDGE * YARD, height: FIELD_HEIGHT },
  middle: {
    x: xAt(LANDING_ZONE_EDGE),
    y: SIDELINE,
    width: (LANDING_ZONE_EDGE - DEEP_EDGE) * YARD,
    height: FIELD_HEIGHT,
  },
  short: { x: 0, y: SIDELINE, width: xAt(LANDING_ZONE_EDGE), height: FIELD_HEIGHT },
  out_of_bounds: { x: 0, y: 0, width: WIDTH, height: SIDELINE },
};

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

const regionStyle = ({ x, y, width, height }: (typeof REGIONS)[LandingSpot]) => ({
  left: percent(x, WIDTH),
  top: percent(y, HEIGHT),
  width: percent(width, WIDTH),
  height: percent(height, HEIGHT),
});

export function LandingSpotDiagram() {
  const [selected, setSelected] = useState<LandingSpot>("deep");
  const selectedValue = DEPTH_CURVE.find(({ spot }) => spot === selected);

  return (
    <figure className="mt-8 max-w-3xl">
      <figcaption>
        <h2 className="text-lg font-semibold">Where a kickoff can land</h2>
        <p className="mt-1 text-sm">Select a spot to see what it gives the receiving team.</p>
      </figcaption>
      <fieldset className="relative mt-4 min-w-0">
        <legend className="sr-only">Landing spot</legend>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          aria-hidden="true"
          className="block w-full"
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
        </svg>
        {LANDING_SPOTS.map((spot, index) => (
          <label
            key={spot}
            style={regionStyle(REGIONS[spot])}
            className="group absolute flex cursor-pointer items-center justify-center hover:bg-current/10 has-checked:ring-4 has-checked:ring-current has-checked:ring-inset has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-500"
          >
            <input
              type="radio"
              name="landing-spot"
              value={spot}
              checked={selected === spot}
              onChange={() => setSelected(spot)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background group-has-checked:bg-amber-300 group-has-checked:text-black sm:size-10 sm:text-xl"
            >
              {index + 1}
            </span>
            <span className="sr-only">{LANDING_SPOT_LABELS[spot]}</span>
          </label>
        ))}
      </fieldset>
      <section aria-live="polite" className="mt-4 border border-current/15 p-4">
        <h3 className="font-semibold">{LANDING_SPOT_LABELS[selected]}</h3>
        <p className="mt-1 text-sm">{LANDING_SPOT_DETAILS[selected].where}</p>
        <p className="mt-3">{LANDING_SPOT_DETAILS[selected].rule}</p>
        {selectedValue && (
          <p className="mt-3">
            Drives after these kicks start at{" "}
            <strong className="font-semibold tabular-nums">
              {selectedValue.opponentPoints.toFixed(2)} expected points
            </strong>{" "}
            on average, from {count(selectedValue.kicks)} kicks
            {selectedValue.lowSample && " (small sample)"}.
          </p>
        )}
      </section>
      <table className="mt-6 w-full text-left text-sm">
        <caption className="pb-2 text-left font-semibold">What each landing spot gives the receiving team</caption>
        <thead>
          <tr className="border-b border-current/40 align-bottom">
            <th scope="col" className="py-2 pr-3">Spot</th>
            <th scope="col" className="py-2 pr-3">Where</th>
            <th scope="col" className="py-2 pr-3 text-right">Kicks</th>
            <th scope="col" className="py-2 text-right">Expected points</th>
          </tr>
        </thead>
        <tbody>
          {DEPTH_CURVE.map(({ spot, opponentPoints, kicks, lowSample }, index) => (
            <tr key={spot} className="border-b border-current/15 align-top">
              <th scope="row" className="py-2 pr-3 font-normal">
                {index + 1}. {LANDING_SPOT_LABELS[spot]}
              </th>
              <td className="py-2 pr-3">{LANDING_SPOT_DETAILS[spot].where}</td>
              <td className="py-2 pr-3 text-right tabular-nums">
                {count(kicks)}
                {lowSample && " (small sample)"}
              </td>
              <td className="py-2 text-right tabular-nums">{opponentPoints.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm">
        Expected points estimate how many net points the receiving team is projected to score next from
        where its drive starts, so lower is better for the kicking team. Averages cover 2024 to 2026
        kickoffs. Kicks that rolled from the landing zone into the end zone are left out, because the
        play-by-play does not say where they landed.
      </p>
    </figure>
  );
}
