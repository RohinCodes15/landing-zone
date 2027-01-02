import type { Metadata } from "next";
import { Only3D } from "@/components/only-3d";
import { Column, Page } from "@/components/page";
import { TeamsStage } from "@/components/scene-stages";
import { TeamTable } from "@/components/team-table";
import { kickoffCount } from "@/lib/landings";
import { loadTeamRatings } from "@/lib/team-ratings";

export const metadata: Metadata = { title: "Teams" };

export default function TeamsPage() {
  const teams = loadTeamRatings();
  return (
    <Page>
      <Column className="pt-10 pb-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Teams</h1>
        <p className="mt-3 max-w-2xl text-lg text-mist">
          Return strength is the yards a team gains per kickoff return compared with an average team.
          Coverage is the yards it saves per return when it kicks. Higher is better in both.
        </p>
      </Column>
      <TeamsStage teams={teams.map((team) => ({ ...team, kickoffs: kickoffCount(team.code) }))} />
      <Column className="mt-6">
        <Only3D>
        <p className="max-w-3xl text-mist">
          In the 3D view, each orb is a team. The bold lines cross at an average team, and each line is one
          yard. Orbs that are larger and higher kicked off more often. Point at an orb to see
          its numbers and click to open that team. On a phone, tap once for the numbers and again to open it.
        </p>
        </Only3D>
        <TeamTable teams={teams} />
      </Column>
    </Page>
  );
}
