import { ModelNote } from "@/components/model-note";
import { RangeStrip } from "@/components/range-strip";
import { signed, signedHundredths } from "@/lib/format";
import type { LandingSpot } from "@/lib/landing-spot";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import type { Matchup } from "@/lib/matchups";
import { RETURNER_SEASON, topReturner } from "@/lib/returners";

/** The legal targets, each 10 yards deep, in the order the kick passes over them. */
const TARGETS: readonly LandingSpot[] = ["middle", "deep", "end_zone"];

function TargetField({ target }: { target: LandingSpot }) {
  return (
    <div aria-hidden="true" className="mt-4 grid grid-cols-3 rounded-lg border-2 border-chalk/70 text-sm">
      {TARGETS.map((spot) => (
        <div
          key={spot}
          className={`flex h-20 items-end border-chalk/40 p-2 not-first:border-l last:border-l-4 last:border-chalk ${
            spot === target ? "bg-ice font-semibold text-night" : ""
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
  const { opponent, target, edge, low, high, closeCall } = matchup;
  const returner = topReturner(opponent);
  return (
    <>
      <h3 className="mt-4 text-sm font-semibold">Best Target</h3>
      <p className="font-display text-2xl leading-tight font-bold">Aim for the {LANDING_SPOT_LABELS[target]}</p>
      {/* Every team name ends in s, so the possessive is a bare apostrophe. */}
      <p className="mt-1">Best expected field-position edge against the {opponentName}’ return unit.</p>
      <TargetField target={target} />
      {closeCall && (
        <p className="mt-4">
          <strong className="mr-1 rounded-full bg-amber px-2.5 py-0.5 font-bold text-night">Close Call</strong>{" "} Another landing spot may be just as good. Let
          wind, hang time, or kicker comfort break the tie.
        </p>
      )}
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="font-semibold">Expected Edge</h3>
          <p className="text-xl tabular-nums">{signed(edge)} pts / game</p>
          <p className="mt-1 text-sm">
            Points saved per game compared to a touchback to the 35-yard line.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Likely Range</h3>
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
          The bright mark is the expected edge and the pale bar is the likely range. The solid line is a touchback. Each
          hash mark is half a point per game.
        </p>
      </div>
      <h3 className="mt-6 font-semibold">{opponentName}’ top returner</h3>
      <p className="text-xl">{returner.name}</p>
      <p className="mt-1 text-sm">
        {returner.returns} returns in {RETURNER_SEASON}, the most on the team. Their drives started at the{" "}
        {returner.averageStart.toFixed(0)}-yard line on average, worth {signedHundredths(returner.pointsAdded)} points per
        return against the league average for kicks to the same spot.
      </p>
      <div className="mt-4">
        <ModelNote />
      </div>
      <button
        type="button"
        onClick={() => window.print()}
        className="mt-6 cursor-pointer rounded-full bg-chalk px-5 py-2.5 font-semibold text-night hover:bg-lamp"
      >
        Print scouting sheet
      </button>
    </>
  );
}
