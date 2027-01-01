"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, Group, Mesh } from "three";
import { DragControls } from "@/components/scene/drag-controls";
import { Field } from "@/components/scene/field";
import { Kick } from "@/components/scene/kick";
import { Label, SceneCanvas } from "@/components/scene/scene-canvas";
import { Floodlights, Motes, Stands, Towers } from "@/components/scene/stadium";
import { GlowZone, ZONES, clickable, zoneColor } from "@/components/scene/zones";
import type { SpotValue } from "@/lib/depth-curve";
import { LANDING_SPOTS } from "@/lib/landing-spot";
import type { LandingSpot } from "@/lib/landing-spot";
import { SHORT_LABELS } from "@/lib/landing-spot-labels";

/** Column height per expected point. Columns start at zero, so their heights compare fairly. */
const YARDS_PER_POINT = 12;
const COLUMN = 3.4;
const TARGET: [number, number, number] = [8, 6, 13];

/** Columns stand on a diagonal facing the camera, so none hides another. */
const COLUMN_AT: Record<LandingSpot, { x: number; z: number }> = {
  end_zone: { x: 11, z: ZONES.end_zone.z },
  deep: { x: 5, z: ZONES.deep.z },
  middle: { x: -1, z: ZONES.middle.z },
  short: { x: -8, z: ZONES.short.z },
  out_of_bounds: { x: ZONES.out_of_bounds.x, z: 5 },
};
const LANDS_BESIDE = 6;

const ease = (from: number, to: number, delta: number) => from + (to - from) * (1 - Math.exp(-4.5 * Math.min(delta, 0.1)));

/** Kicks land next to the column, or behind it on the narrow out of bounds strip. */
function landing(spot: LandingSpot): [number, number, number] {
  const { x, z } = COLUMN_AT[spot];
  return spot === "out_of_bounds" ? [x, 0.2, z + LANDS_BESIDE] : [x - LANDS_BESIDE, 0.2, z];
}

function Column({ value, selected, onSelect }: { value: SpotValue; selected: boolean; onSelect: () => void }) {
  const { spot, opponentPoints, low, high, lowSample } = value;
  const bar = useRef<Mesh>(null);
  const band = useRef<Mesh>(null);
  const label = useRef<Group>(null);
  const shown = useRef({ height: 0.01, low: 0.01, high: 0.02 });
  const color = zoneColor(spot);
  const glow = useMemo(() => new Color(color), [color]);
  const [name, ...rest] = SHORT_LABELS[spot].split(" ");

  useFrame((_, delta) => {
    const now = shown.current;
    now.height = ease(now.height, opponentPoints * YARDS_PER_POINT, delta);
    now.low = ease(now.low, low * YARDS_PER_POINT, delta);
    now.high = ease(now.high, high * YARDS_PER_POINT, delta);
    if (bar.current) {
      bar.current.scale.y = now.height;
      bar.current.position.y = now.height / 2;
    }
    if (band.current) {
      band.current.scale.y = Math.max(now.high - now.low, 0.05);
      band.current.position.y = (now.high + now.low) / 2;
    }
    if (label.current) label.current.position.y = Math.max(now.high, now.height) + 1.4;
  });

  return (
    <group position={[COLUMN_AT[spot].x, 0.1, COLUMN_AT[spot].z]} {...clickable(onSelect)}>
      <mesh ref={bar} castShadow>
        <boxGeometry args={[COLUMN, 1, COLUMN]} />
        <meshStandardMaterial
          color={color}
          emissive={glow}
          emissiveIntensity={selected ? 1.1 : 0.3}
          roughness={0.35}
        />
      </mesh>
      <mesh ref={band}>
        <boxGeometry args={[COLUMN * 1.4, 1, COLUMN * 1.4]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <group ref={label}>
        <Label>
          <div className={`scene-label ${selected ? "scene-label-on" : ""}`}>
            <span className="block text-lg leading-none font-bold">{opponentPoints.toFixed(2)}</span>
            <span className="block text-xs whitespace-nowrap">
              {name}
              {/* Full names would overlap on a phone. */}
              <span className="max-sm:hidden"> {rest.join(" ")}</span>
            </span>
            {lowSample && <span className="block text-xs whitespace-nowrap">Small sample</span>}
          </div>
        </Label>
      </group>
    </group>
  );
}

export default function AimScene({
  values,
  selected,
  onSelect,
}: {
  values: readonly SpotValue[];
  selected: LandingSpot;
  onSelect: (spot: LandingSpot) => void;
}) {
  return (
    <SceneCanvas position={[52, 33, 62]} target={TARGET} fov={40} shift={0.17} fog={[110, 320]}>
      <DragControls target={TARGET} />
      <Floodlights reach={46} center={[0, 0, 16]} />
      <Field />
      <Stands />
      <Towers />
      <Motes count={260} />
      {LANDING_SPOTS.map((spot) => (
        <GlowZone key={spot} spot={spot} strength={spot === selected ? 1 : 0.12} onSelect={() => onSelect(spot)} />
      ))}
      {values.map((value, i) => (
        <group key={value.spot}>
          <Column value={value} selected={value.spot === selected} onSelect={() => onSelect(value.spot)} />
          <Kick
            to={landing(value.spot)}
            color={zoneColor(value.spot)}
            delay={0.8 + i * 1.3}
            every={8}
            height={26}
          />
        </group>
      ))}
    </SceneCanvas>
  );
}
