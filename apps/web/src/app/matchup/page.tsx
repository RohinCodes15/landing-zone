import type { Metadata } from "next";
import { MatchupPicker } from "@/components/matchup-picker";
import { Page } from "@/components/page";

export const metadata: Metadata = { title: "Matchup" };

export default function MatchupPage() {
  return (
    <Page>
      <MatchupPicker />
    </Page>
  );
}
