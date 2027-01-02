"use client";

import { useState } from "react";
import { PillRadios } from "@/components/pill-radios";
import { TiltCard } from "@/components/tilt-card";
import { count } from "@/lib/format";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import { situationValues } from "@/lib/situations";
import type { Conditions, Quarter, Situation, SituationScore } from "@/lib/situations";

/** These groups must match pipeline/build_situations.py. */
const SCORES: { value: SituationScore; label: string }[] = [
  { value: "behind", label: "Behind by 4+" },
  { value: "close", label: "Within 3" },
  { value: "ahead", label: "Ahead by 4+" },
];
const QUARTERS: { value: Quarter; label: string }[] = [
  { value: "1", label: "1st" },
  { value: "2", label: "2nd" },
  { value: "3", label: "3rd" },
  { value: "4", label: "4th" },
];
const CONDITIONS: { value: Conditions; label: string }[] = [
  { value: "indoors", label: "Dome or closed roof" },
  { value: "light_wind", label: "Wind under 10 mph" },
  { value: "windy", label: "Wind 10+ mph" },
];

export function GameSituation() {
  const [situation, setSituation] = useState<Situation>({ score: "close", quarter: "1", conditions: "indoors" });
  const change = (part: Partial<Situation>) => setSituation((current) => ({ ...current, ...part }));

  return (
    <TiltCard className="p-6">
      <section aria-labelledby="situation-heading">
        <h2 id="situation-heading" className="text-lg font-bold">Game situation</h2>
        <p className="mt-1 text-sm text-mist">
          Early sample: league averages from 2025 and 2026. They are not specific to these teams and do not
          change the matchup result.
        </p>
        <div className="mt-5 space-y-4">
          <PillRadios legend="Kicking team score" options={SCORES} value={situation.score} onChange={(score) => change({ score })} />
          <PillRadios legend="Quarter" options={QUARTERS} value={situation.quarter} onChange={(quarter) => change({ quarter })} />
          <PillRadios legend="Wind or dome" options={CONDITIONS} value={situation.conditions} onChange={(conditions) => change({ conditions })} />
        </div>
        <div aria-live="polite">
          <table className="mt-6 w-full text-left">
            <caption className="pb-2 text-left text-sm">
              Expected points for the receiving team. Lower is better for the kicking team.
            </caption>
            <thead>
              <tr className="border-b border-chalk/40">
                <th scope="col" className="py-2 pr-3">Spot</th>
                <th scope="col" className="py-2 pr-3 text-right">Points</th>
                <th scope="col" className="py-2 text-right">Kicks</th>
              </tr>
            </thead>
            <tbody>
              {situationValues(situation).map(({ spot, opponentPoints, kicks, lowSample }) => (
                <tr key={spot} className="border-b border-chalk/15 align-top tabular-nums">
                  <th scope="row" className="py-2 pr-3 font-semibold">{LANDING_SPOT_LABELS[spot]}</th>
                  <td className="py-2 pr-3 text-right">{opponentPoints === null ? "No kicks" : opponentPoints.toFixed(2)}</td>
                  <td className="py-2 text-right">
                    {count(kicks)}
                    {lowSample && <span className="block text-sm">Small sample</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </TiltCard>
  );
}
