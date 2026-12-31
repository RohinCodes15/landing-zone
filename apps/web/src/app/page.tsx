import { LandingSpotDiagram } from "@/components/landing-spot-diagram";

export default function HomePage() {
  return (
    <>
      <h1 className="max-w-3xl text-3xl font-semibold text-balance">
        Target the landing zone: how NFL kickoff placement shapes every drive.
      </h1>
      <LandingSpotDiagram />
    </>
  );
}
