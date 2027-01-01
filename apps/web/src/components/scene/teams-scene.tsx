"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Mesh, MeshStandardMaterial } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { DragControls } from "@/components/scene/drag-controls";
import { Halo } from "@/components/scene/halo";
import { Label, SceneCanvas } from "@/components/scene/scene-canvas";
import { Floodlights, Motes } from "@/components/scene/stadium";
import { readable } from "@/components/scene/team-color";
import { count, signed } from "@/lib/format";
import type { TeamRating } from "@/lib/team-ratings";
import { teamColor, teamPath } from "@/lib/teams";

export type TeamPoint = TeamRating & { kickoffs: number };

const UNITS_PER_YARD = 15;
const REACH = 2.5;
const WHOLE_YARDS = [-2, -1, 0, 1, 2];
const LARGEST = 1.9;
const TARGET: [number, number, number] = [0, 3, 2];

function Orb({
  team,
  most,
  fewest,
  active,
  onHover,
  onOpen,
}: {
  team: TeamPoint;
  most: number;
  fewest: number;
  active: boolean;
  onHover: (code: string | null) => void;
  onOpen: () => void;
}) {
  const mesh = useRef<Mesh>(null);
  const color = useMemo(() => readable(teamColor(team.code)), [team.code]);
  const radius = LARGEST * Math.sqrt(team.kickoffs / most);
  const height = 4 + ((team.kickoffs - fewest) / (most - fewest)) * 13;
  const [x, z] = [team.coverage * UNITS_PER_YARD, -team.returnStrength * UNITS_PER_YARD];

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const pace = 1 - Math.exp(-9 * Math.min(delta, 0.1));
    const material = mesh.current.material as MeshStandardMaterial;
    mesh.current.scale.setScalar(mesh.current.scale.x + ((active ? 1.35 : 1) - mesh.current.scale.x) * pace);
    material.emissiveIntensity += ((active ? 1.8 : 0.55) - material.emissiveIntensity) * pace;
  });

  const point = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (event.pointerType !== "mouse") return;
    onHover(team.code);
    document.body.style.cursor = "pointer";
  };
  const leave = (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== "mouse") return;
    onHover(null);
    document.body.style.cursor = "";
  };
  const open = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 6) return;
    // There is no hover on a touch screen, so the first tap shows the label and the second opens the page.
    if (active) onOpen();
    else onHover(team.code);
  };

  return (
    <group position={[x, 0, z]}>
      <Line points={[[0, 0, 0], [0, height - radius, 0]]} color={color} lineWidth={1} transparent opacity={0.45} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.05}>
        <circleGeometry args={[radius * 0.55, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} />
      </mesh>
      <Halo position={[0, height, 0]} color={color} radius={radius * 2.3} strength={0.55} />
      <mesh ref={mesh} position-y={height} castShadow onPointerOver={point} onPointerOut={leave} onClick={open}>
        <sphereGeometry args={[radius, 32, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.35} />
      </mesh>
      <Label position={[0, height + radius + 1.3, 0]} front={active}>
        {active ? (
          <div className="scene-label scene-label-on whitespace-nowrap">
            <span className="block text-lg leading-tight font-bold">{team.code}</span>
            <span className="block text-xs">Returns {signed(team.returnStrength)} yards</span>
            <span className="block text-xs">Coverage {signed(team.coverage)} yards</span>
            <span className="block text-xs">{count(team.kickoffs)} kickoffs</span>
          </div>
        ) : (
          <span className="block rounded bg-night/75 px-1 text-xs font-semibold text-chalk max-sm:hidden">{team.code}</span>
        )}
      </Label>
    </group>
  );
}

function Floor() {
  const reach = REACH * UNITS_PER_YARD;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.06} receiveShadow>
        <planeGeometry args={[reach * 2 + 6, reach * 2 + 6]} />
        <meshStandardMaterial color="#123c2a" roughness={1} />
      </mesh>
      {WHOLE_YARDS.map((yard) => yard * UNITS_PER_YARD).map((at) => (
        <group key={at}>
          <Line points={[[at, 0, -reach], [at, 0, reach]]} color="#eef3ea" lineWidth={at === 0 ? 2.5 : 1} transparent opacity={at === 0 ? 0.8 : 0.2} />
          <Line points={[[-reach, 0, at], [reach, 0, at]]} color="#eef3ea" lineWidth={at === 0 ? 2.5 : 1} transparent opacity={at === 0 ? 0.8 : 0.2} />
        </group>
      ))}
      {(
        [
          ["Better coverage", [reach - 3, 0, 4]],
          ["Better returns", [6, 0, 2 - reach]],
          ["Weaker coverage", [3 - reach, 0, -4]],
          ["Weaker returns", [6, 0, reach - 3]],
        ] as const
      ).map(([text, position]) => (
        <Label key={text} position={[...position]}>
          <span className="block w-18 rounded bg-night/75 py-0.5 text-center text-sm leading-tight text-chalk">{text}</span>
        </Label>
      ))}
    </>
  );
}

export default function TeamsScene({ teams }: { teams: readonly TeamPoint[] }) {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  const kickoffs = teams.map((team) => team.kickoffs);
  const [fewest, most] = [Math.min(...kickoffs), Math.max(...kickoffs)];
  return (
    <SceneCanvas position={[25, 54, 60]} target={TARGET} fov={40} fog={[110, 280]}>
      <DragControls target={TARGET} drift={active === null} />
      <Floodlights reach={52} center={[0, 0, 0]} />
      <Motes count={240} />
      <Floor />
      {teams.map((team) => (
        <Orb
          key={team.code}
          team={team}
          most={most}
          fewest={fewest}
          active={active === team.code}
          onHover={setActive}
          onOpen={() => {
            document.body.style.cursor = "";
            router.push(teamPath(team.code));
          }}
        />
      ))}
    </SceneCanvas>
  );
}
