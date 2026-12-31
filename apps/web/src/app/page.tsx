import { LandingSpotDiagram } from "@/components/landing-spot-diagram";
import { loadKickoffs } from "@/lib/sample";

export default function HomePage() {
  return (
    <>
      {/* [X] is a placeholder until the pipeline produces the real number. */}
      <h1 className="max-w-3xl text-3xl font-semibold text-balance">
        Target the landing zone, save [X] yards: how NFL kickoff placement shapes every drive.
      </h1>
      <LandingSpotDiagram kickoffs={loadKickoffs()} />
    </>
  );
}
