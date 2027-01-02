import type { LandingSpot } from "@/lib/landing-spot";

/** The only place landing spot wording lives. Edit the text here to change it everywhere. */
export const LANDING_SPOT_LABELS: Record<LandingSpot, string> = {
  end_zone: "End Zone",
  deep: "Deep Landing Zone",
  middle: "Mid Landing Zone",
  short: "Short Kick (Penalty)",
  out_of_bounds: "Out of Bounds",
};

/** Chart tags from docs/submission/labels.md. */
export const SHORT_LABELS: Record<LandingSpot, string> = {
  end_zone: "End Zone",
  deep: "Deep Zone",
  middle: "Mid Zone",
  short: "Short",
  out_of_bounds: "Out of Bounds",
};

/** Yard lines here must match DEEP_EDGE and LANDING_ZONE_EDGE in landing-spot.ts. */
export const LANDING_SPOT_DETAILS: Record<LandingSpot, { where: string; rule: string }> = {
  end_zone: {
    where: "Goal line or beyond",
    rule: "The receiving team can return it or take a touchback. A touchback usually starts the drive at its own 35 (30 in 2024).",
  },
  deep: {
    where: "Between the goal line and the 10",
    rule: "The receiving team must return it, unless the ball goes on into the end zone.",
  },
  middle: {
    where: "From the 11 to the 20",
    rule: "The receiving team must return it, unless the ball goes on into the end zone.",
  },
  short: {
    where: "Landed short of the 20",
    rule: "This is a penalty on the kicking team. The drive usually starts at the receiving team's 40.",
  },
  out_of_bounds: {
    where: "Over a sideline, before the goal line",
    rule: "This is a penalty on the kicking team. The drive usually starts at the receiving team's 40.",
  },
};
