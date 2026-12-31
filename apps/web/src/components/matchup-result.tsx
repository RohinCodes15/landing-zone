import { ModelNote } from "@/components/model-note";
import { RangeStrip } from "@/components/range-strip";
import { signed } from "@/lib/format";
import type { LandingSpot } from "@/lib/landing-spot";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import type { Matchup } from "@/lib/matchups";

/** The legal targets, each 10 yards deep, in the order the kick passes over them. */
const TARGETS: readonly LandingSpot[] = ["middle", "deep", "end_zone"];

function TargetField({ target }: { target: LandingSpot }) {
  return (
    <div aria-hidden="true" className="mt-4 grid grid-cols-3 border-2 border-current text-sm">
      {TARGETS.map((spot) => (
        <div
          key={spot}
          className={`flex h-24 items-end border-current/40 p-2 not-first:border-l last:border-l-4 last:border-current ${
            spot === target ? "bg-emerald-700 font-semibold text-white" : ""
          }`}
        >
          {LANDING_SPOT_LABELS[spot]}
        </div>
      ))}
    </div>
  );
}

/** Wording follows docs/submission/matchup-copy.md. */
export function MatchupResult({ matchup, opponentName }: { matchup: Matchup; opponentName: string }) {
  const { target, edge, low, high, closeCall } = matchup;
  return (
    <>
      <h3 className="mt-4 text-sm font-semibold">Best Target</h3>
      <p className="text-2xl font-semibold">Aim for the {LANDING_SPOT_LABELS[target]}</p>
      {/* Every team name ends in s, so the possessive is a bare apostrophe. */}
      <p className="mt-1">Best expected field-position edge against the {opponentName}’ return unit.</p>
      <TargetField target={target} />
      {closeCall && (
        <p className="mt-4">
          <strong className="font-semibold">Close Call:</strong> Another landing spot may be just as good. Let
          wind, hang time, or kicker comfort break the tie.
        </p>
      )}
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold">Expected Edge</h3>
          <p className="text-xl tabular-nums">{signed(edge)} pts / game</p>
          <p className="mt-1 text-sm">
            Points saved per game compared to a touchback to the 35-yard line.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Likely Range</h3>
          <p className="text-xl tabular-nums">
            {signed(low)} to {signed(high)} pts / game
          </p>
          <p className="mt-1 text-sm">
            Where the true edge likely sits once sample size and matchup noise are factored in.
          </p>
        </div>
      </div>
      <div className="mt-6">
        <RangeStrip edge={edge} low={low} high={high} />
        <p className="mt-2 text-sm">
          Green is the expected edge and gray is the likely range. The solid line is a touchback. Each
          hash mark is half a point per game.
        </p>
      </div>
      <div className="mt-4">
        <ModelNote />
      </div>
    </>
  );
}
