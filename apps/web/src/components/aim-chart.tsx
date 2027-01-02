"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { FootballLoader } from "@/components/football-loader";
import { LandingSpotDiagram } from "@/components/landing-spot-diagram";
import { Only3D } from "@/components/only-3d";
import { Column } from "@/components/page";
import { PillRadios } from "@/components/pill-radios";
import { Stage } from "@/components/stage";
import { TiltCard } from "@/components/tilt-card";
import { SEASONS, depthCurve } from "@/lib/depth-curve";
import type { Season } from "@/lib/depth-curve";
import { count } from "@/lib/format";
import { LANDING_SPOTS } from "@/lib/landing-spot";
import type { LandingSpot } from "@/lib/landing-spot";
import { LANDING_SPOT_DETAILS, LANDING_SPOT_LABELS } from "@/lib/landing-spot-labels";
import { useViewMode } from "@/lib/view-mode";

const AimScene = dynamic(() => import("@/components/scene/aim-scene"), {
  ssr: false,
  loading: () => <FootballLoader />,
});

const SEASON_OPTIONS = SEASONS.map((season) => ({
  value: season,
  label: season === "all" ? "All three" : season,
}));
const SPOT_OPTIONS = LANDING_SPOTS.map((spot) => ({ value: spot, label: LANDING_SPOT_LABELS[spot] }));

const points = (value: number) => value.toFixed(2);

export function AimChart() {
  const [season, setSeason] = useState<Season>("all");
  const [selected, setSelected] = useState<LandingSpot>("deep");
  const flat = useViewMode() === "2d";
  const values = depthCurve(season);
  const value = values.find(({ spot }) => spot === selected);
  const when = season === "all" ? "2024 to 2026" : season;

  return (
    <section aria-labelledby="aim-heading" className="pt-16 sm:pt-24">
      <Column>
        <h2 id="aim-heading" className="text-3xl font-bold sm:text-4xl">What each landing spot gives away</h2>
        <p className="mt-3 max-w-2xl text-lg text-mist">
          Expected points for the receiving team from the drive that follows. Lower is better for the kicking
          team.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-10 gap-y-5">
          <PillRadios legend="Season" options={SEASON_OPTIONS} value={season} onChange={setSeason} />
          <PillRadios legend="Landing spot" options={SPOT_OPTIONS} value={selected} onChange={setSelected} />
        </div>
      </Column>

      <div className={flat ? "" : "relative mt-6"}>
        <Stage
          className="stage-fade relative h-[27rem] w-full overflow-hidden sm:h-[36rem] lg:h-[44rem]"
          turnable
          scene={<AimScene values={values} selected={selected} onSelect={setSelected} />}
          flat={
            <Column className="pt-6">
              <LandingSpotDiagram selected={selected} onSelect={setSelected} />
            </Column>
          }
        />
        <Column className={flat ? "mt-6" : "relative z-10 -mt-6 lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:flex lg:items-center lg:justify-end"}>
          <TiltCard className="p-6 lg:pointer-events-auto lg:w-80">
            <div aria-live="polite">
              <h3 className="text-xl font-bold">{LANDING_SPOT_LABELS[selected]}</h3>
              <p className="mt-1 text-mist">{LANDING_SPOT_DETAILS[selected].where}</p>
              {value && (
                <>
                  <p className="mt-5">
                    <span className="block font-display text-5xl font-bold">{points(value.opponentPoints)}</span>
                    expected points for the receiving team
                  </p>
                  <p className="mt-3 text-mist">
                    80% range {points(value.low)} to {points(value.high)}, from {count(value.kicks)} kicks in {when}
                    {value.lowSample && ". This is a small sample"}.
                  </p>
                </>
              )}
              <p className="mt-5 border-t border-chalk/20 pt-4">{LANDING_SPOT_DETAILS[selected].rule}</p>
            </div>
          </TiltCard>
        </Column>
      </div>

      <Column className="mt-8">
        <p className="max-w-3xl text-mist">
          Blue spots are legal targets. Orange spots cost the kicking team a penalty.{" "}
          <Only3D>
            In the 3D view, the pale sleeve around each column is the 80% range of the average, and each arc shows a
            kick flying to that spot. Pick a column to see its details, or drag to turn the field.
          </Only3D>
        </p>
        <div className="mt-8 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="aim-table">
          <table className="w-full text-left sm:min-w-[34rem]">
            <caption id="aim-table" className="pb-3 text-left text-lg font-semibold">
              Expected points for the receiving team by landing spot, {when}
            </caption>
            <thead>
              <tr className="border-b border-chalk/40 align-bottom">
                <th scope="col" className="py-2 pr-3">Spot</th>
                <th scope="col" className="py-2 pr-3 max-sm:hidden">Where</th>
                <th scope="col" className="py-2 pr-3 text-right">Kicks</th>
                <th scope="col" className="py-2 pr-3 text-right">Points</th>
                <th scope="col" className="py-2 text-right">80% range</th>
              </tr>
            </thead>
            <tbody>
              {values.map(({ spot, opponentPoints, low, high, kicks, lowSample }) => (
                <tr key={spot} className="border-b border-chalk/15 align-top tabular-nums">
                  <th scope="row" className="py-2 pr-3 font-semibold">{LANDING_SPOT_LABELS[spot]}</th>
                  <td className="py-2 pr-3 max-sm:hidden">{LANDING_SPOT_DETAILS[spot].where}</td>
                  <td className="py-2 pr-3 text-right">
                    {count(kicks)}
                    {lowSample && <span className="block text-sm">Small sample</span>}
                  </td>
                  <td className="py-2 pr-3 text-right">{points(opponentPoints)}</td>
                  <td className="py-2 text-right whitespace-nowrap">{points(low)} to {points(high)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-mist">
          Expected points estimate how many net points the receiving team is projected to score next from
          where its drive starts. Kicks that rolled from the landing zone into the end zone are left out,
          because the play-by-play does not say where they landed. The 2026 season runs through week 17.
        </p>
      </Column>
    </section>
  );
}
