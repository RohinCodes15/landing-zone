"use client";

import { useLayoutEffect, useRef } from "react";
import { Mesh } from "three";
import { DragControls } from "@/components/scene/drag-controls";
import { ICE } from "@/components/scene/palette";
import { Label, SceneCanvas, useSceneTime } from "@/components/scene/scene-canvas";
import { Floodlights, Motes } from "@/components/scene/stadium";

export type ErrorPair = { label: string; teamModel: number; leagueAverage: number };

/** Columns start at zero, so two errors that are nearly equal look nearly equal. */
const YARDS_PER_POINT = 38;
const COLUMN = 3.6;
const LEAGUE = "#a9bdc4";
const GROUP_GAP = 17;
const TARGET: [number, number, number] = [0, 7, 0];

function ErrorColumn({ x, value, name, color, delay }: { x: number; value: number; name: string; color: string; delay: number }) {
  const bar = useRef<Mesh>(null);
  const height = value * YARDS_PER_POINT;
  useLayoutEffect(() => {
    bar.current?.scale.setY(0.001);
  }, []);
  useSceneTime((time) => {
    if (!bar.current) return;
    const grown = 1 - (1 - Math.min(Math.max((time - delay) / 1.4, 0), 1)) ** 3;
    bar.current.scale.y = Math.max(height * grown, 0.001);
    bar.current.position.y = bar.current.scale.y / 2;
  });
  return (
    <group position-x={x}>
      <mesh ref={bar} castShadow>
        <boxGeometry args={[COLUMN, 1, COLUMN]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.35} />
      </mesh>
      <Label position={[0, height + 1.9, 0]}>
        <div className="scene-label text-center">
          <span className="block text-base leading-none font-bold">{value.toFixed(3)}</span>
          <span className="block text-xs whitespace-nowrap">{name}</span>
        </div>
      </Label>
    </group>
  );
}

export default function ValidationScene({ pairs }: { pairs: readonly ErrorPair[] }) {
  return (
    <SceneCanvas position={[16, 17, 46]} target={TARGET} fov={36} fog={[80, 220]}>
      <DragControls target={TARGET} />
      <Floodlights reach={36} center={[0, 0, 0]} />
      <Motes count={160} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[56, 34]} />
        <meshStandardMaterial color="#143f2c" roughness={1} />
      </mesh>
      {pairs.map(({ label, teamModel, leagueAverage }, i) => (
        <group key={label} position-x={(i - (pairs.length - 1) / 2) * GROUP_GAP * 1.35}>
          <ErrorColumn x={-4.4} value={teamModel} name="Team model" color={ICE} delay={0.3 + i * 0.35} />
          <ErrorColumn x={4.4} value={leagueAverage} name="League average" color={LEAGUE} delay={0.45 + i * 0.35} />
          <Label position={[0, 0, 6.5]}>
            <span className="block w-40 text-center text-sm font-semibold text-chalk">{label}</span>
          </Label>
        </group>
      ))}
    </SceneCanvas>
  );
}
