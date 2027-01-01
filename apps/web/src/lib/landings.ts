import landings from "../../../../data/app/landings.json";
import { LANDING_SPOTS } from "./landing-spot";
import type { LandingSpot } from "./landing-spot";

export type Landing = {
  /** Null when the play-by-play does not say where the kick landed. */
  spot: LandingSpot | null;
  /** The receiving team's yard line. Null when only the spot was recorded, as on most touchbacks. */
  yard: number | null;
};

/** Each row is [season, landing spot index, yard line], from pipeline/build_depth_curve.py. */
const rows = landings as unknown as Record<string, [number, number | null, number | null][]>;

export const teamLandings = (code: string): Landing[] =>
  (rows[code] ?? []).map(([, spot, yard]) => ({ spot: spot === null ? null : LANDING_SPOTS[spot], yard }));

export const kickoffCount = (code: string) => rows[code]?.length ?? 0;
