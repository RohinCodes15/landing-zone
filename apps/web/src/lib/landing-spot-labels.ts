import type { LandingSpot } from "@/lib/landing-spot";

/** The only place landing spot wording lives. Edit the text here to change it everywhere. */
export const LANDING_SPOT_LABELS: Record<LandingSpot, string> = {
  end_zone: "Into the end zone",
  deep: "Deep in the landing zone",
  middle: "Middle of the landing zone",
  short: "Short of the landing zone",
  out_of_bounds: "Out of bounds",
};
