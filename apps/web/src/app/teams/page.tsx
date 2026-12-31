import type { Metadata } from "next";
import { TeamTable } from "@/components/team-table";
import { loadTeamRatings } from "@/lib/team-ratings";

export const metadata: Metadata = { title: "Teams" };

export default function TeamsPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Teams</h1>
      <p className="mt-2 max-w-2xl">
        Return strength is the yards a team gains per kickoff return compared with an average team.
        Coverage is the yards it saves per return when it kicks. Higher is better in both.
      </p>
      <TeamTable teams={loadTeamRatings()} />
    </>
  );
}
