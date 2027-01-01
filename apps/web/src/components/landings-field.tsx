import { END_ZONE_DEPTH, FARTHEST_YARD, HALF_FIELD_WIDTH, landingDensity } from "@/lib/landing-layout";
import type { Dot } from "@/lib/landing-layout";

const SPAN = FARTHEST_YARD + END_ZONE_DEPTH;
const SIDE = 5;
const LINES = [0, 10, 20, 30, 40];

/** The 2D view of one team's kicks, with the end zone on the right. */
export function LandingsField({ dots, color }: { dots: readonly Dot[]; color: string }) {
  const xAt = (yard: number) => FARTHEST_YARD - yard;
  return (
    <svg
      viewBox={`-0.5 ${-HALF_FIELD_WIDTH - SIDE} ${SPAN + 1} ${(HALF_FIELD_WIDTH + SIDE) * 2}`}
      aria-hidden="true"
      className="mx-auto block w-full max-w-4xl px-4"
    >
      <rect x={0} y={-HALF_FIELD_WIDTH} width={SPAN} height={HALF_FIELD_WIDTH * 2} className="fill-[#17472f] stroke-chalk" strokeWidth={0.4} />
      {landingDensity(dots, SPAN).map((heat, step) => (
        <rect
          key={step}
          x={SPAN - step - 1}
          y={-HALF_FIELD_WIDTH}
          width={1}
          height={HALF_FIELD_WIDTH * 2}
          className="fill-lamp"
          fillOpacity={heat * 0.45}
        />
      ))}
      {LINES.map((yard) => (
        <g key={yard}>
          <line x1={xAt(yard)} x2={xAt(yard)} y1={-HALF_FIELD_WIDTH} y2={HALF_FIELD_WIDTH} className="stroke-chalk/60" strokeWidth={yard === 0 ? 0.5 : 0.15} />
          <text x={xAt(yard) - 0.6} y={HALF_FIELD_WIDTH - 1} textAnchor="end" fontSize={2.2} className="fill-chalk">
            {yard === 0 ? "Goal" : yard}
          </text>
        </g>
      ))}
      {dots.map(({ x, yard }, i) => (
        <circle key={i} cx={xAt(yard)} cy={x} r={0.5} fill={color} className="stroke-chalk" strokeWidth={0.18} />
      ))}
    </svg>
  );
}
