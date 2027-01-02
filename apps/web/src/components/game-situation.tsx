"use client";

import { Only3D } from "@/components/only-3d";
import { PillRadios } from "@/components/pill-radios";
import { TiltCard } from "@/components/tilt-card";
import { count } from "@/lib/format";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import { situationResult } from "@/lib/situations";
import type { Situation } from "@/lib/situations";

/** These groups must match situation_key in pipeline/export_app.py. */
const SCORES = [
  { value: "trailing_8_plus", label: "Behind by 8+" },
  { value: "trailing_1_to_7", label: "Behind by 1–7" },
  { value: "tied", label: "Tied" },
  { value: "leading_1_to_7", label: "Ahead by 1–7" },
  { value: "leading_8_plus", label: "Ahead by 8+" },
];
const QUARTERS = [
  { value: "1", label: "1st" },
  { value: "2", label: "2nd" },
  { value: "3", label: "3rd" },
  { value: "4", label: "4th" },
  { value: "5", label: "Overtime" },
];
const WEATHER = [
  { value: "dome", label: "Dome or closed roof" },
  { value: "wind_under_15_mph", label: "Wind under 15 mph" },
  { value: "wind_15_plus_mph", label: "Wind 15+ mph" },
  { value: "wind_unknown", label: "Wind not recorded" },
];

const labelOf = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label;

export const situationLabel = ({ score, quarter, weather }: Situation) =>
  [
    labelOf(SCORES, score),
    quarter === "5" ? "Overtime" : `${labelOf(QUARTERS, quarter)} quarter`,
    labelOf(WEATHER, weather),
  ].join(", ");

export function GameSituation({
  situation,
  onChange,
}: {
  situation: Situation;
  onChange: (situation: Situation) => void;
}) {
  const change = (part: Partial<Situation>) => onChange({ ...situation, ...part });
  const result = situationResult(situation);

  return (
    <TiltCard className="p-6">
      <section aria-labelledby="situation-heading">
        <h2 id="situation-heading" className="text-lg font-bold">Game situation</h2>
        <p className="mt-1 text-sm text-mist">
          League estimates from 2025 and 2026 kickoffs. They are not specific to these teams and do not change the
          matchup result.{" "}
          <Only3D>In the 3D view, the kick follows whichever you changed last: the teams or the situation.</Only3D>
        </p>
        <div className="mt-5 space-y-4">
          <PillRadios legend="Kicking team score" options={SCORES} value={situation.score} onChange={(score) => change({ score })} />
          <PillRadios legend="Quarter" options={QUARTERS} value={situation.quarter} onChange={(quarter) => change({ quarter })} />
          <PillRadios legend="Wind or dome" options={WEATHER} value={situation.weather} onChange={(weather) => change({ weather })} />
        </div>
        <div aria-live="polite" className="mt-6">
          {result ? (
            <>
              <p className="font-semibold">
                {result.best ? `Lowest estimate: ${LANDING_SPOT_LABELS[result.best]}` : "No clear answer"}
              </p>
              <p className="mt-1 text-sm">
                {result.best
                  ? "Compares only spots with at least 20 kicks."
                  : "Fewer than two spots have the 20 kicks we need to compare them."}
              </p>
              <table className="mt-4 w-full text-left">
                <caption className="pb-2 text-left text-sm">
                  Expected points for the receiving team. Lower is better for the kicking team. Spots with few kicks are
                  pulled toward the league average.
                </caption>
                <thead>
                  <tr className="border-b border-chalk/40">
                    <th scope="col" className="py-2 pr-3">Spot</th>
                    <th scope="col" className="py-2 pr-3 text-right">Points</th>
                    <th scope="col" className="py-2 text-right">Kicks</th>
                  </tr>
                </thead>
                <tbody>
                  {result.spots.map(({ spot, opponentPoints, kicks, lowSample }) => (
                    <tr key={spot} className="border-b border-chalk/15 align-top tabular-nums">
                      <th scope="row" className="py-2 pr-3 font-semibold">{LANDING_SPOT_LABELS[spot]}</th>
                      <td className="py-2 pr-3 text-right">{opponentPoints.toFixed(2)}</td>
                      <td className="py-2 text-right">
                        {count(kicks)}
                        {lowSample && <span className="block text-sm">Small sample</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p>No kickoffs in this situation yet, so there is no estimate.</p>
          )}
        </div>
      </section>
    </TiltCard>
  );
}
