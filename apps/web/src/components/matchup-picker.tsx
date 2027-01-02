"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FootballLoader } from "@/components/football-loader";
import { GameSituation } from "@/components/game-situation";
import { LandingSpotDiagram } from "@/components/landing-spot-diagram";
import { MatchupResult } from "@/components/matchup-result";
import { Column } from "@/components/page";
import { ScoutingSheet } from "@/components/scouting-sheet";
import { Stage } from "@/components/stage";
import { TiltCard } from "@/components/tilt-card";
import { MATCHUPS } from "@/lib/matchups";
import { situationResult } from "@/lib/situations";
import type { Situation } from "@/lib/situations";
import { TEAMS, teamName } from "@/lib/teams";
import type { TeamCode } from "@/lib/teams";
import { useViewMode } from "@/lib/view-mode";

const MatchupScene = dynamic(() => import("@/components/scene/matchup-scene"), {
  ssr: false,
  loading: () => <FootballLoader />,
});

type Choice = TeamCode | "";

function TeamSelect({
  label,
  value,
  unavailable,
  onChange,
}: {
  label: string;
  value: Choice;
  unavailable: Choice;
  onChange: (code: Choice) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Choice)}
        className="mt-1 block w-full rounded-lg border border-chalk/50 bg-stand p-3 text-base font-normal text-chalk"
      >
        <option value="">Choose a team</option>
        {TEAMS.map(({ code, name }) => (
          <option key={code} value={code} disabled={code === unavailable}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Links can carry any text, so anything that is not a team counts as no choice. */
const teamIn = (code: string | null): Choice => TEAMS.find((team) => team.code === code)?.code ?? "";

export function MatchupPicker() {
  const params = useSearchParams();
  const kicking = teamIn(params.get("kicking"));
  const receiving = teamIn(params.get("opponent"));
  const opponent = receiving === kicking ? "" : receiving;
  const [situation, setSituation] = useState<Situation>({ score: "tied", quarter: "1", weather: "dome" });
  /** The kick follows whichever control changed last. */
  const [aimBySituation, setAimBySituation] = useState(false);
  const matchup = MATCHUPS.find((row) => row.kicking === kicking && row.opponent === opponent);

  const pickTeam = (side: "kicking" | "opponent") => (code: Choice) => {
    const next = new URLSearchParams(params);
    if (code) next.set(side, code);
    else next.delete(side);
    window.history.replaceState(null, "", `?${next}`);
    setAimBySituation(false);
  };
  const aim = aimBySituation
    ? { target: situationResult(situation)?.best, kickId: Object.values(situation).join(), closeCall: false }
    : { target: matchup?.target, kickId: `${kicking}-${opponent}`, closeCall: matchup?.closeCall ?? false };

  const flat = useViewMode() === "2d";

  return (
    <>
      <div className={`sky relative lg:min-h-[52rem] ${matchup ? "print:hidden" : ""}`}>
        <div className="lg:absolute lg:inset-0">
          <Stage
            className="relative h-[24rem] w-full overflow-hidden [mask-image:linear-gradient(#000_90%,transparent)] sm:h-[30rem] lg:sticky lg:top-0 lg:h-svh lg:max-h-full"
            scene={<MatchupScene matchup={matchup} {...aim} />}
          flat={
            <Column className="pt-10 lg:pl-[32rem]">
              <LandingSpotDiagram selected={aim.target} />
            </Column>
          }
          />
        </div>
        <Column className={`relative ${flat ? "pt-10" : "-mt-10 lg:pointer-events-none lg:mt-0 lg:pt-10"}`}>
          <div className="space-y-5 lg:pointer-events-auto lg:max-w-md">
            <h1 className="text-3xl font-bold sm:text-4xl">Matchup</h1>
            <p className="text-lg">Pick the team kicking off and the team it is kicking to.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <TeamSelect label="Kicking team" value={kicking} unavailable={opponent} onChange={pickTeam("kicking")} />
              <TeamSelect label="Opponent" value={opponent} unavailable={kicking} onChange={pickTeam("opponent")} />
            </div>
            <TiltCard className={`p-6 ${matchup?.closeCall ? "close-call" : ""}`}>
              <section aria-live="polite">
                <h2 className="text-lg font-bold">
                  {matchup ? `${teamName(kicking)} kicking to ${teamName(opponent)}` : "Matchup result"}
                </h2>
                {matchup ? (
                  <MatchupResult matchup={matchup} opponentName={teamName(opponent)} />
                ) : (
                  <p className="mt-1 text-mist">Choose both teams to see the matchup.</p>
                )}
              </section>
            </TiltCard>
            <GameSituation
              situation={situation}
              onChange={(next) => {
                setSituation(next);
                setAimBySituation(true);
              }}
            />
          </div>
        </Column>
      </div>
      {matchup && <ScoutingSheet matchup={matchup} situation={situation} />}
    </>
  );
}
