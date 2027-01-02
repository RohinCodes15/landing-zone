"use client";

import { useEffect } from "react";
import { situationLabel } from "@/components/game-situation";
import { depthCurve } from "@/lib/depth-curve";
import { count, signed, signedHundredths } from "@/lib/format";
import type { LandingSpot } from "@/lib/landing-spot";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import { END_ZONE_TOUCHBACKS } from "@/lib/matchups";
import type { Matchup } from "@/lib/matchups";
import { RETURNER_SEASON, topReturner } from "@/lib/returners";
import { situationResult } from "@/lib/situations";
import type { Situation } from "@/lib/situations";
import { loadTeamRatings } from "@/lib/team-ratings";
import { teamName } from "@/lib/teams";

const LEGAL: readonly LandingSpot[] = ["end_zone", "deep", "middle"];
/** Darker is better for the kicking team. */
const SHADES = ["bg-neutral-400", "bg-neutral-300", "bg-neutral-100"];

const TEAMS = loadTeamRatings();

function unitRating(code: string, key: "returnStrength" | "coverage") {
  const value = TEAMS.find((team) => team.code === code)?.[key] ?? 0;
  return { value: signed(value), rank: TEAMS.filter((team) => team[key] > value).length + 1 };
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="border-b border-black text-[11pt] font-bold">{children}</h2>;
}

function Adjustment({ title, note, situation }: { title: string; note: string; situation: Situation }) {
  const result = situationResult(situation);
  return (
    <div className="border border-black p-2">
      <h3 className="font-bold">{title}</h3>
      <p className="text-[8pt]">{situationLabel(situation)}</p>
      <p className="mt-1">
        Recommended shift: <strong>{result?.best ? LANDING_SPOT_LABELS[result.best] : "No clear answer"}</strong>
      </p>
      <p className="mt-1 text-[8pt]">{note}</p>
    </div>
  );
}

/**
 * The one-page printout, hidden on screen. Layout and wording follow docs/submission/scouting-sheet.md,
 * leaving out the facts we have no data for. Week, date and stadium are blanks to fill in by hand.
 */
export function ScoutingSheet({ matchup, situation }: { matchup: Matchup; situation: Situation }) {
  const { kicking, opponent, target, edge, low, high, closeCall, edgePerKick, kicksPerGame, runnerUp, runnerUpGap } = matchup;
  const returner = topReturner(opponent);
  const returnUnit = unitRating(opponent, "returnStrength");
  const coverage = unitRating(kicking, "coverage");
  const ranked = depthCurve("2026")
    .filter(({ spot }) => LEGAL.includes(spot))
    .toSorted((a, b) => a.opponentPoints - b.opponentPoints);

  // Next keeps visited pages mounted but hidden. An effect ends when that happens, so other pages print normally.
  useEffect(() => {
    document.documentElement.classList.add("prints-sheet");
    return () => document.documentElement.classList.remove("prints-sheet");
  }, []);

  return (
    <article className="scouting-sheet hidden space-y-3 bg-white text-[9pt] leading-snug text-black print:block">
      <header className="flex items-end justify-between gap-4 border-b-2 border-black pb-2">
        <div>
          <h1 className="text-[15pt] leading-tight font-bold">
            {teamName(kicking)} vs. {teamName(opponent)}: Kickoff Scouting Sheet
          </h1>
          <p className="mt-2">Week ______ &nbsp; Date ____________ &nbsp; Stadium ______________________</p>
        </div>
        <p className="shrink-0 text-right text-[8pt]">
          2024–2026 Dynamic Kickoff Rules
          <br />
          Landing Zone
        </p>
      </header>

      <section className="border-2 border-black p-3">
        <div className="flex items-start justify-between">
          <h2 className="text-[9pt] font-bold">BEST TARGET</h2>
          {closeCall && <strong className="border border-black bg-neutral-200 px-2">CLOSE CALL</strong>}
        </div>
        <p className="font-display text-[17pt] leading-tight font-bold">Aim for the {LANDING_SPOT_LABELS[target]}</p>
        <p>Best expected field-position edge against the {teamName(opponent)}’ return unit.</p>
        <div className="mt-2 grid grid-cols-2 gap-4">
          <p>
            <strong>Expected Edge: {signedHundredths(edgePerKick)} pts / kick</strong>
            <br />
            vs. a sure touchback to the 35. {signed(edge)} a game at {kicksPerGame.toFixed(1)} kickoffs.
          </p>
          <p>
            <strong>Likely Range: {signed(low)} to {signed(high)} pts / game</strong>
            <br />
            Accounts for sample size and matchup noise.
          </p>
        </div>
        {target === "end_zone" && (
          <p className="mt-2">
            End Zone means the goal line or beyond. {END_ZONE_TOUCHBACKS} of those kicks become touchbacks; the value
            averages in the rest, which are returned.
          </p>
        )}
        {closeCall && (
          <p className="mt-2">
            {LANDING_SPOT_LABELS[runnerUp]} is next, {runnerUpGap.toFixed(2)} pts / kick behind. Let wind, hang time, or
            kicker comfort decide.
          </p>
        )}
      </section>

      <div className="grid grid-cols-[58fr_42fr] gap-4">
        <section>
          <Heading>Landing Spot Breakdown</Heading>
          <div className="mt-2 grid grid-cols-[1fr_1fr_1fr_1fr] border border-black text-center text-[8pt]">
            {LEGAL.map((spot) => (
              <div
                key={spot}
                className={`flex h-20 flex-col justify-center border-r border-black p-1 ${SHADES[ranked.findIndex((row) => row.spot === spot)]}`}
              >
                {LANDING_SPOT_LABELS[spot]}
                {spot === target && <strong>AIM HERE</strong>}
              </div>
            ))}
            <div className="flex h-20 flex-col justify-center p-1">
              {LANDING_SPOT_LABELS.short}
            </div>
          </div>
          <p className="mt-1 text-[8pt]">Darker shading marks a better league-wide result for the kicking team.</p>
          <table className="mt-2 w-full text-left">
            <caption className="pb-1 text-left text-[8pt]">
              League-wide expected points for the receiving team in 2026, best to worst. Not specific to this matchup.
            </caption>
            <thead>
              <tr className="border-b border-black">
                <th scope="col" className="py-1">Target</th>
                <th scope="col" className="py-1 text-right">Points</th>
                <th scope="col" className="py-1 text-right">Likely range</th>
                <th scope="col" className="py-1 text-right">Kicks</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((row, i) => (
                <tr key={row.spot} className="border-b border-neutral-400 tabular-nums">
                  <th scope="row" className="py-1 font-normal">{i + 1}. {LANDING_SPOT_LABELS[row.spot]}</th>
                  <td className="py-1 text-right">{row.opponentPoints.toFixed(2)}</td>
                  <td className="py-1 text-right">{row.low.toFixed(2)} to {row.high.toFixed(2)}</td>
                  <td className="py-1 text-right">{count(row.kicks)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2">
            Avoid a Short Kick (before the 20-yard line) and Out of Bounds. Both hand the {teamName(opponent)} penalty
            field position.
          </p>
        </section>

        <section className="space-y-2">
          <Heading>Matchup Snapshot</Heading>
          <div>
            <h3 className="font-bold">{teamName(opponent)} return unit</h3>
            <p>
              Primary returner: <strong>{returner.name}</strong> ({returner.returns} returns in {RETURNER_SEASON})
            </p>
            <p>Average drive start on those returns: own {returner.averageStart.toFixed(0)}</p>
            <p>EP added per return: {signedHundredths(returner.pointsAdded)} vs. league average</p>
            <p>Return strength: {returnUnit.value} yds / return (#{returnUnit.rank} of {TEAMS.length})</p>
          </div>
          <div>
            <h3 className="font-bold">{teamName(kicking)} kickoff unit</h3>
            <p>Coverage: {coverage.value} yds saved / return (#{coverage.rank} of {TEAMS.length})</p>
          </div>
          <div>
            <h3 className="font-bold">Coaching Keys</h3>
            <ul className="list-disc pl-4">
              <li>Primary plan: aim for the {LANDING_SPOT_LABELS[target]}.</li>
              <li>Watch for: {returner.name}, their most-used returner.</li>
              <li>Fallback: if wind pushes kicks short, aim deeper rather than risk a short-kick penalty.</li>
            </ul>
          </div>
        </section>
      </div>

      <section>
        <Heading>Sideline Adjustments</Heading>
        <p className="mt-1 text-[8pt]">League estimates from 2025 and 2026, not specific to these teams.</p>
        <div className="mt-1 grid grid-cols-3 gap-2">
          <Adjustment
            title="Protecting a Late Lead"
            situation={{ score: "leading_1_to_7", quarter: "4", weather: situation.weather }}
            note="Put stopping explosive returns ahead of squeezing out an extra yard of average field position."
          />
          <Adjustment
            title="Into Wind"
            situation={{ ...situation, weather: "wind_15_plus_mph" }}
            note="Build in a cushion past the 20-yard line so gusts do not turn a kick into a short-kick penalty."
          />
          <Adjustment
            title="Trailing Late"
            situation={{ score: "trailing_1_to_7", quarter: "4", weather: situation.weather }}
            note="Take the spot with the lowest expected points for the receiving team."
          />
        </div>
      </section>

      <footer className="space-y-1 text-[8pt]">
        <p>
          Expected Points (EP) estimates how many net points the receiving team is projected to score next from a given
          yard line. Lower opponent EP means a better kickoff for us.
        </p>
        <p>
          Model estimates from NFL play-by-play under Dynamic Kickoff rules. In testing, adjusting for teams did not beat
          league averages. Adjust on-field for wind, hang time, and kicker feel. Data: nflverse, CC-BY 4.0.
        </p>
        <div className="pt-1 text-[9pt]">
          <p className="font-bold">Notes:</p>
          <div className="h-7 border-b border-black" />
          <div className="h-7 border-b border-black" />
        </div>
      </footer>
    </article>
  );
}
