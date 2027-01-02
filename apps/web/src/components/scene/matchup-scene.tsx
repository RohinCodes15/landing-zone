"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, MathUtils, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { Field } from "@/components/scene/field";
import { Kick } from "@/components/scene/kick";
import { AMBER, ICE } from "@/components/scene/palette";
import { SceneCanvas, useSceneTime } from "@/components/scene/scene-canvas";
import { Floodlights, Motes, Stands, Towers } from "@/components/scene/stadium";
import { readable } from "@/components/scene/team-color";
import { GlowZone, ZONES } from "@/components/scene/zones";
import type { LandingSpot } from "@/lib/landing-spot";
import type { Matchup } from "@/lib/matchups";
import { teamColor } from "@/lib/teams";

const TARGETS: readonly LandingSpot[] = ["end_zone", "deep", "middle"];
const OVERVIEW = { position: new Vector3(34, 26, 74), target: new Vector3(0, 2, 14) };
const KICK_DELAY = 1.1;

/** Drops from the overview to field level in front of the target, looking at the landing. */
function FlyingCamera({ target }: { target: LandingSpot | undefined }) {
  const goal = useMemo(() => {
    if (!target) return OVERVIEW;
    const { z } = ZONES[target];
    return { position: new Vector3(15, 4.2, z + 27), target: new Vector3(0, 3.6, z) };
  }, [target]);
  const looking = useRef(OVERVIEW.target.clone());
  const time = useRef(0);

  useFrame(({ camera }, delta) => {
    const step = Math.min(delta, 0.1);
    time.current += step;
    const sway = Math.sin(time.current / 5);
    const pace = 1 - Math.exp(-1.7 * step);
    camera.position.x += (goal.position.x + sway * 1.6 - camera.position.x) * pace;
    camera.position.y += (goal.position.y + sway * 0.3 - camera.position.y) * pace;
    camera.position.z += (goal.position.z - camera.position.z) * pace;
    looking.current.lerp(goal.target, pace);
    camera.lookAt(looking.current);
  });
  return null;
}

/** A slow amber ring around the landing point when another spot may be as good. */
function CloseCallRing({ z }: { z: number }) {
  const ring = useRef<Mesh>(null);
  const color = useMemo(() => new Color(AMBER).multiplyScalar(1.3), []);
  useSceneTime((time) => {
    if (!ring.current) return;
    const pulse = 0.5 - 0.5 * Math.cos((time * Math.PI * 2) / 2.8);
    ring.current.scale.setScalar(MathUtils.lerp(4.6, 5.6, pulse));
    (ring.current.material as MeshBasicMaterial).opacity = 0.25 + 0.7 * pulse;
  });
  return (
    <mesh ref={ring} position={[0, 0.2, z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.93, 1, 72]} />
      <meshBasicMaterial color={color} transparent depthWrite={false} />
    </mesh>
  );
}

export default function MatchupScene({
  matchup,
  target,
  kickId,
  closeCall,
}: {
  matchup: Matchup | undefined;
  target: LandingSpot | undefined;
  /** A new id kicks the ball again, even at the same target. */
  kickId: string;
  closeCall: boolean;
}) {
  const z = target ? ZONES[target].z : 5;
  return (
    <SceneCanvas position={[34, 26, 74]} target={[0, 2, 14]} fov={42} shift={-0.17} focus={[0, 1.5, z]} blur={1.8} fog={[80, 270]}>
      <FlyingCamera target={target} />
      <Floodlights reach={46} center={[0, 0, 16]} />
      <Field endZone={matchup && { text: matchup.opponent, color: teamColor(matchup.opponent) }} />
      <Stands />
      <Towers />
      <Motes count={420} />
      {TARGETS.map((spot) => (
        <GlowZone key={spot} spot={spot} strength={spot === target ? 0.8 : 0.05} color={ICE} />
      ))}
      {target && (
        <Kick
          key={kickId}
          to={[0, 0.3, z]}
          color={matchup ? readable(teamColor(matchup.kicking)) : ICE}
          delay={KICK_DELAY}
          height={25}
          ballSize={1}
          burst={0.62}
        />
      )}
      {closeCall && <CloseCallRing z={z} />}
    </SceneCanvas>
  );
}
