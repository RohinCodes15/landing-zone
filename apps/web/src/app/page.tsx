import Link from "next/link";
import { AimChart } from "@/components/aim-chart";
import { Column, Page } from "@/components/page";
import { HeroStage } from "@/components/scene-stages";
import { HEADLINE } from "@/lib/headline";

export default function HomePage() {
  return (
    <Page>
      <section className="sky relative flex min-h-[34rem] items-end overflow-hidden h-[calc(100svh-4.5rem)] max-h-[60rem]">
        <HeroStage />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-night via-night/55 via-35% to-transparent" />
        <Column className="relative pb-12 sm:pb-16">
          <h1 className="max-w-3xl text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            NFL touchbacks fell from {HEADLINE.before} to {HEADLINE.after} of kickoffs. Where should you aim now?
          </h1>
          <p className="mt-5 max-w-2xl text-lg sm:text-xl">
            After 2024, the touchback moved from the {HEADLINE.oldSpot}-yard line to the {HEADLINE.newSpot}, and
            far more kicks now stay in play. We measured what each landing spot gives the other team.
          </p>
          <Link
            href="/matchup"
            className="mt-7 inline-block rounded-full bg-lamp px-6 py-3 font-bold text-night hover:bg-chalk"
          >
            Find the best target for a matchup
          </Link>
          <p className="mt-6 text-sm text-mist">
            Rates compare 2024 with 2025 and 2026, for kicks from the 35 that reached a legal landing spot.
          </p>
        </Column>
      </section>
      <AimChart />
    </Page>
  );
}
