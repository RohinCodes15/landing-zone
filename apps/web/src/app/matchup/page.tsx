import type { Metadata } from "next";
import { Suspense } from "react";
import { MatchupPicker } from "@/components/matchup-picker";
import { Column, Page } from "@/components/page";

export const metadata: Metadata = { title: "Matchup" };

export default function MatchupPage() {
  return (
    <Page>
      <Suspense fallback={<Column className="pt-10"><h1 className="text-3xl font-bold sm:text-4xl">Matchup</h1></Column>}>
        <MatchupPicker />
      </Suspense>
    </Page>
  );
}
