"use client";

import dynamic from "next/dynamic";
import { FootballLoader } from "@/components/football-loader";
import { LandingSpotDiagram } from "@/components/landing-spot-diagram";
import { LandingsField } from "@/components/landings-field";
import { ResampleStrip } from "@/components/resample-strip";
import type { TeamPoint } from "@/components/scene/teams-scene";
import type { ErrorPair } from "@/components/scene/validation-scene";
import { Stage } from "@/components/stage";
import type { Dot } from "@/lib/landing-layout";

const HeroScene = dynamic(() => import("@/components/scene/hero-scene"), { ssr: false, loading: () => <FootballLoader /> });
const TeamsScene = dynamic(() => import("@/components/scene/teams-scene"), { ssr: false, loading: () => <FootballLoader /> });
const LandingsScene = dynamic(() => import("@/components/scene/landings-scene"), { ssr: false, loading: () => <FootballLoader /> });
const BootstrapScene = dynamic(() => import("@/components/scene/bootstrap-scene"), { ssr: false, loading: () => <FootballLoader /> });
const ValidationScene = dynamic(() => import("@/components/scene/validation-scene"), { ssr: false, loading: () => <FootballLoader /> });

const WIDE = "stage-fade relative h-[27rem] w-full overflow-hidden sm:h-[36rem] lg:h-[42rem]";
const INSET = "relative h-[24rem] w-full overflow-hidden rounded-3xl sm:h-[30rem]";

/** The loading ball sits above the headline on a phone and beside it on a wide screen. */
export const HeroStage = () => (
  <Stage
    className="absolute inset-0 [&_.football-loader]:pb-[60svh] lg:[&_.football-loader]:pb-0 lg:[&_.football-loader]:pl-[70vw]"
    scene={<HeroScene />}
    flat={
      <div className="absolute top-6 right-4 left-4 sm:left-auto sm:w-80 xl:w-96 lg:right-[max(1.5rem,calc(50%-34.5rem))]">
        <LandingSpotDiagram />
      </div>
    }
  />
);

/** With no 3D view, the sortable table below carries the same ratings. */
export const TeamsStage = ({ teams }: { teams: readonly TeamPoint[] }) => (
  <Stage className={WIDE} turnable scene={<TeamsScene teams={teams} />} />
);

export const LandingsStage = ({ code, color, dots }: { code: string; color: string; dots: readonly Dot[] }) => (
  <Stage
    className={WIDE}
    turnable
    scene={<LandingsScene code={code} color={color} dots={dots} />}
    flat={<LandingsField dots={dots} color={color} />}
  />
);

export const BootstrapStage = () => (
  <Stage className={INSET} turnable scene={<BootstrapScene />} flat={<ResampleStrip />} />
);

/** With no 3D view, the error table below carries the same numbers. */
export const ValidationStage = ({ pairs }: { pairs: readonly ErrorPair[] }) => (
  <Stage className={INSET} turnable scene={<ValidationScene pairs={pairs} />} />
);
