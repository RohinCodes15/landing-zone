import type { Metadata } from "next";
import { MatchupPicker } from "@/components/matchup-picker";

export const metadata: Metadata = { title: "Matchup" };

export default function MatchupPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Matchup</h1>
      <p className="mt-2">Pick the team kicking off and the team it is kicking to.</p>
      <MatchupPicker />
    </>
  );
}
