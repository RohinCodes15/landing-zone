import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Column, Page } from "@/components/page";
import { ModelNote } from "@/components/model-note";
import { LandingsStage } from "@/components/scene-stages";
import { TargetTable } from "@/components/target-table";
import { TiltCard } from "@/components/tilt-card";
import { YardStrip } from "@/components/yard-strip";
import { count, signed } from "@/lib/format";
import { layOutLandings } from "@/lib/landing-layout";
import { LANDING_SPOTS } from "@/lib/landing-spot";
import { LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import { teamLandings } from "@/lib/landings";
import { MATCHUPS } from "@/lib/matchups";
import { loadTeamRatings, ratingReach } from "@/lib/team-ratings";
import { TEAMS, teamColor } from "@/lib/teams";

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

  const landings = teamLandings(team.code);
  const spots = [...LANDING_SPOTS, null].map((spot) => ({
    label: spot ? LANDING_SPOT_LABELS[spot] : "Not recorded",
    kicks: landings.filter((landing) => landing.spot === spot).length,
  }));
  const depthUnknown = landings.filter(({ spot, yard }) => spot === "end_zone" && yard === null).length;

  return (
    <Page>
      <Column className="pt-10 pb-6">
        <Link href="/teams" className="underline">All teams</Link>
        <h1 className="mt-4 text-3xl font-bold sm:text-5xl">{team.name}</h1>
        <p className="mt-3 max-w-2xl text-lg text-mist">
          Where their {count(landings.length)} kickoffs landed from 2024 to 2026. The glow is brightest at
          the yard lines they hit most.
        </p>
      </Column>
      <LandingsStage code={team.code} color={teamColor(team.code)} dots={layOutLandings(landings)} />
      <Column className="mt-6">
        <p className="max-w-3xl text-mist">
          Each dot is one kick. The play-by-play records how deep a kick landed but not how far across the
          field, so the dots are spread sideways only to keep them apart. {count(depthUnknown)} kicks are
          recorded only as reaching the end zone, so those dots are spread evenly over it.
        </p>
        <table className="mt-8 w-full max-w-xl text-left">
          <caption className="pb-3 text-left text-lg font-semibold">Kicks by landing spot</caption>
          <thead>
            <tr className="border-b border-chalk/40">
              <th scope="col" className="py-2 pr-3">Spot</th>
              <th scope="col" className="py-2 pr-3 text-right">Kicks</th>
              <th scope="col" className="py-2 text-right">Share</th>
            </tr>
          </thead>
          <tbody>
            {spots.map(({ label, kicks }) => (
              <tr key={label} className="border-b border-chalk/15 tabular-nums">
                <th scope="row" className="py-2 pr-3 font-normal">{label}</th>
                <td className="py-2 pr-3 text-right">{count(kicks)}</td>
                <td className="py-2 text-right">{((kicks / landings.length) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {RATINGS.map(({ key, label, meaning, returns }) => (
            <TiltCard key={key} className="p-6">
              <h2 className="text-xl font-bold">{label}</h2>
              <p className="mt-2">
                <span className="font-display text-4xl font-bold">{signed(team[key])}</span>{" "}
                <span>ranks {teams.filter((other) => other[key] > team[key]).length + 1} of {teams.length}</span>
              </p>
              <div className="mt-4">
                <YardStrip value={team[key]} reach={reach} />
              </div>
              <p className="mt-3 text-mist">{meaning}, compared with an average team (the center line). Based on {count(team[returns])} returned kickoffs.</p>
            </TiltCard>
          ))}
        </div>
        <h2 className="mt-16 text-2xl font-bold">Where the {team.name} should aim</h2>
        <div className="mt-2 max-w-2xl">
          <ModelNote />
        </div>
        <TargetTable matchups={matchups} />
      </Column>
    </Page>
  );
}
