import { LandingSpotDiagram } from "@/components/landing-spot-diagram";
import { loadKickoffs } from "@/lib/sample";

export default function HomePage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Landing Zone</h1>
      <LandingSpotDiagram kickoffs={loadKickoffs()} />
    </>
  );
}
