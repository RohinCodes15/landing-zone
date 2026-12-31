"use client";

import { useState } from "react";
import { MatchupResult } from "@/components/matchup-result";
import { MATCHUPS } from "@/lib/matchups";
import { TEAMS, teamName } from "@/lib/teams";
import type { TeamCode } from "@/lib/teams";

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
        className="mt-1 block w-full border border-current/40 bg-background p-2 text-base font-normal text-foreground"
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

export function MatchupPicker() {
  const [kicking, setKicking] = useState<Choice>("");
  const [opponent, setOpponent] = useState<Choice>("");
  const matchup = MATCHUPS.find((row) => row.kicking === kicking && row.opponent === opponent);

  return (
    <div className="mt-6 max-w-3xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <TeamSelect label="Kicking team" value={kicking} unavailable={opponent} onChange={setKicking} />
        <TeamSelect label="Opponent" value={opponent} unavailable={kicking} onChange={setOpponent} />
      </div>
      <section aria-live="polite" className="mt-6 border border-current/15 p-4">
        <h2 className="font-semibold">
          {matchup ? `${teamName(kicking)} kicking to ${teamName(opponent)}` : "Matchup result"}
        </h2>
        {matchup ? (
          <MatchupResult matchup={matchup} opponentName={teamName(opponent)} />
        ) : (
          <p className="mt-1 text-sm">Choose both teams to see the matchup.</p>
        )}
      </section>
    </div>
  );
}
