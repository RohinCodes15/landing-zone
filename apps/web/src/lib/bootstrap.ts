import data from "../../../../data/app/bootstrap.json";

export const BOOTSTRAP = {
  season: data.season,
  average: data.avg_opponent_start_ep,
  low: data.range_80[0],
  high: data.range_80[1],
  replicates: data.replicates,
  draws: data.draws,
};

const BINS = 26;
const [least, most] = [Math.min(...data.draws), Math.max(...data.draws)];
export const DRAW_SCALE = { least, most };

export type StackedDraw = { value: number; level: number };

/** Drops each resampled average into a narrow bin and stacks it on the ones already there. */
export function stackDraws(draws: readonly number[] = data.draws): StackedDraw[] {
  const width = (most - least) / BINS;
  const levels = new Map<number, number>();
  return draws.map((draw) => {
    const bin = Math.min(Math.floor((draw - least) / width), BINS - 1);
    const level = levels.get(bin) ?? 0;
    levels.set(bin, level + 1);
    return { value: least + (bin + 0.5) * width, level };
  });
}
