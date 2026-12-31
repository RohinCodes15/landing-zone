import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModelNote } from "@/components/model-note";
import { YardStrip } from "@/components/yard-strip";
import { TargetTable } from "@/components/target-table";
import { count, signed } from "@/lib/format";
import { MATCHUPS } from "@/lib/matchups";
import { loadTeamRatings, ratingReach } from "@/lib/team-ratings";
import { TEAMS } from "@/lib/teams";

const RATINGS = [
  { key: "returnStrength", label: "Return strength", meaning: "Yards gained per kickoff return", returns: "returnCount" },
  { key: "coverage", label: "Coverage", meaning: "Yards saved per return when kicking", returns: "coverageCount" },
] as const;

const findTeam = (slug: string) => loadTeamRatings().find(({ code }) => code.toLowerCase() === slug);

export function generateStaticParams() {
  return TEAMS.map(({ code }) => ({ team: code.toLowerCase() }));
}

export async function generateMetadata({ params }: PageProps<"/teams/[team]">): Promise<Metadata> {
  const { team: slug } = await params;
  return { title: findTeam(slug)?.name ?? "Team not found" };
}

export default async function TeamPage({ params }: PageProps<"/teams/[team]">) {
  const { team: slug } = await params;
  const team = findTeam(slug);
  if (!team) notFound();

  const teams = loadTeamRatings();
  const reach = ratingReach(teams);
  const matchups = MATCHUPS.filter(({ kicking }) => kicking === team.code).toSorted((a, b) => b.edge - a.edge);

  return (
    <>
      <Link href="/teams" className="text-sm underline">All teams</Link>
      <h1 className="mt-4 text-2xl font-semibold">{team.name}</h1>
      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        {RATINGS.map(({ key, label, meaning, returns }) => (
          <section key={key}>
            <h2 className="font-semibold">{label}</h2>
            <p className="mt-1">
              <span className="text-2xl tabular-nums">{signed(team[key])}</span>{" "}
              <span>ranks {teams.filter((other) => other[key] > team[key]).length + 1} of {teams.length}</span>
            </p>
            <div className="mt-3">
              <YardStrip value={team[key]} reach={reach} />
            </div>
            <p className="mt-2 text-sm">{meaning}, compared with an average team (the center line). Based on {count(team[returns])} returned kickoffs.</p>
          </section>
        ))}
      </div>
      <h2 className="mt-12 text-lg font-semibold">Where the {team.name} should aim</h2>
      <div className="mt-1 max-w-2xl">
        <ModelNote />
      </div>
      <TargetTable matchups={matchups} />
    </>
  );
}
