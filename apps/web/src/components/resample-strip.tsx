import { BOOTSTRAP, DRAW_SCALE, stackDraws } from "@/lib/bootstrap";

const WIDTH = 100;
const BALL = WIDTH / 26;

/** The 2D view of the resampled averages, stacked where they landed. */
export function ResampleStrip() {
  const draws = stackDraws();
  const height = (Math.max(...draws.map(({ level }) => level)) + 1) * BALL;
  const xAt = (value: number) => ((value - DRAW_SCALE.least) / (DRAW_SCALE.most - DRAW_SCALE.least)) * WIDTH;
  const inside = (value: number) => value >= BOOTSTRAP.low && value <= BOOTSTRAP.high;
  return (
    <svg viewBox={`-4 -2 ${WIDTH + 8} ${height + 10}`} aria-hidden="true" className="block w-full max-w-2xl">
      <rect x={xAt(BOOTSTRAP.low)} y={-2} width={xAt(BOOTSTRAP.high) - xAt(BOOTSTRAP.low)} height={height + 2} className="fill-ice/20" />
      {draws.map(({ value, level }, i) => (
        <circle key={i} cx={xAt(value)} cy={height - (level + 0.5) * BALL} r={BALL * 0.42} className={inside(value) ? "fill-ice" : "fill-mist"} />
      ))}
      <path d={`M-2 ${height}H${WIDTH + 2}`} className="stroke-chalk/60" strokeWidth={0.3} />
      {[BOOTSTRAP.low, BOOTSTRAP.average, BOOTSTRAP.high].map((value) => (
        <text key={value} x={xAt(value)} y={height + 5} textAnchor="middle" fontSize={3.4} className="fill-chalk">
          {value.toFixed(3)}
        </text>
      ))}
    </svg>
  );
}
