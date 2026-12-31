import type { Kickoff } from "@/lib/sample";

export const LANDING_SPOTS = [
  "end_zone",
  "deep",
  "middle",
  "short",
  "out_of_bounds",
] as const;

export type LandingSpot = (typeof LANDING_SPOTS)[number];

/** Receiving team's yard lines. The landing zone runs from the goal line to the 20. */
export const LANDING_ZONE_EDGE = 20;
export const DEEP_EDGE = 10;

const KICK_PATTERN =
  /kicks -?\d+ yards from (?:([A-Z]+) )?\d+ to (?:(end zone)|(?:([A-Z]+) )?(-?\d+))(, out of bounds|, short of landing zone)?/;

/**
 * Null when the description does not say which part of the field the kick reached.
 * shortcut: parses play text, replace when the kickoffs contract has a landing spot field
 */
export function landingSpot({ desc }: Pick<Kickoff, "desc">): LandingSpot | null {
  const match = KICK_PATTERN.exec(desc);
  if (!match) return null;

  const [, kickingSide, endZone, landingSide, yardText, outcome] = match;
  if (outcome === ", out of bounds") return "out_of_bounds";
  if (outcome === ", short of landing zone") return "short";
  if (endZone) return "end_zone";

  // Midfield has no team name, and a kick still on the kicking side never got there.
  if (!landingSide || landingSide === kickingSide) return "short";

  const yardLine = Number(yardText);
  if (yardLine <= 0) return "end_zone";
  if (yardLine <= DEEP_EDGE) return "deep";
  if (yardLine <= LANDING_ZONE_EDGE) return "middle";
  return "short";
}
