import Link from "next/link";
import { RangeStrip } from "@/components/range-strip";
import { signed } from "@/lib/format";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import type { Matchup } from "@/lib/matchups";
import { teamName, teamPath } from "@/lib/teams";

/** One kicking team's best target against each opponent. */
export function TargetTable({ matchups }: { matchups: readonly Matchup[] }) {
  return (
    <table className="mt-3 w-full table-fixed text-left">
      <caption className="max-w-2xl pb-4 text-left text-sm">
        Expected edge is points saved per game compared to a sure touchback to the 35-yard line, based on 2026
        kickoffs and this team’s {matchups[0].kicksPerGame.toFixed(1)} kickoffs a game. The pale bar is the likely range, the bright mark is the edge, the solid line is a touchback, and each hash mark is half a
        point.
      </caption>
      <thead>
        <tr className="border-b border-current/40 align-bottom text-sm sm:text-base">
          <th scope="col" className="py-2">Opponent</th>
          <th scope="col" className="py-2 pl-4 sm:pl-8">Best target</th>
          <th scope="col" className="py-2 pl-4 sm:pl-8">Expected edge</th>
        </tr>
      </thead>
      <tbody>
        {matchups.map(({ opponent, target, edge, low, high, closeCall, runnerUp }) => (
          <tr key={opponent} className="border-b border-current/15 align-top">
            <th scope="row" className="py-2 font-normal">
              <Link href={teamPath(opponent)} className="underline decoration-current/40 hover:decoration-current">
                {teamName(opponent)}
              </Link>
            </th>
            <td className="py-2 pl-4 sm:pl-8">
              {LANDING_SPOT_LABELS[target]}
              {closeCall && <span className="block text-sm">Close to {LANDING_SPOT_LABELS[runnerUp]}</span>}
            </td>
            <td className="py-2 pl-4 tabular-nums sm:pl-8">
              {signed(edge)}{" "}
              <span className="block text-sm sm:inline">
                ({signed(low)} to {signed(high)})
              </span>
              <div className="mt-1">
                <RangeStrip edge={edge} low={low} high={high} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
