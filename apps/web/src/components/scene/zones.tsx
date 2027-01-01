"use client";

import { Line } from "@react-three/drei";
import { useMemo } from "react";
import { AdditiveBlending, Color } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { FIELD_WIDTH, HALF_WIDTH } from "@/components/scene/field";
import { FLARE, ICE } from "@/components/scene/palette";
import { DEEP_EDGE, LANDING_ZONE_EDGE } from "@/lib/landing-spot";
import type { LandingSpot } from "@/lib/landing-spot";

const SHORT_END = 44;
const OUT_WIDTH = 6;

type Zone = { x: number; z: number; width: number; depth: number };

const across = (from: number, to: number): Zone => ({
  x: 0,
  z: (from + to) / 2,
  width: FIELD_WIDTH - 1.6,
  depth: to - from - 0.6,
});

/** Where each landing spot sits on the field. Out of bounds is drawn on one sideline only. */
export const ZONES: Record<LandingSpot, Zone> = {
  end_zone: across(-10, 0),
  deep: across(0, DEEP_EDGE),
  middle: across(DEEP_EDGE, LANDING_ZONE_EDGE),
  short: across(LANDING_ZONE_EDGE, SHORT_END),
  out_of_bounds: { x: HALF_WIDTH + 1.4 + OUT_WIDTH / 2, z: SHORT_END / 2, width: OUT_WIDTH, depth: SHORT_END },
};

const PENALTIES: readonly LandingSpot[] = ["short", "out_of_bounds"];

/** Blue spots are legal targets. Orange spots cost the kicking team a penalty. */
export const zoneColor = (spot: LandingSpot) => (PENALTIES.includes(spot) ? FLARE : ICE);

const hatchVertex = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const hatchFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vAt;
  void main() {
    float across = (vAt.x + vAt.y) / 2.6;
    float soft = fwidth(across);
    float stripe = abs(fract(across) - 0.5) * 2.0;
    gl_FragColor = vec4(uColor, smoothstep(0.62 - soft, 0.62 + soft, stripe) * uStrength);
  }`;

/** Stripes mark a penalty. A solid orange tint over green turf only looks brown. */
function Hatch({ color, strength }: { color: string; strength: number }) {
  const uniforms = useMemo(
    () => ({ uColor: { value: new Color(color) }, uStrength: { value: strength } }),
    [color, strength],
  );
  return (
    <shaderMaterial
      key={strength}
      uniforms={uniforms}
      vertexShader={hatchVertex}
      fragmentShader={hatchFragment}
      transparent
      depthWrite={false}
    />
  );
}

/** A lit rectangle of turf with a bright edge. */
export function GlowZone({
  spot,
  strength,
  color = zoneColor(spot),
  onSelect,
}: {
  spot: LandingSpot;
  /** From 0 for barely lit to 1 for fully lit. */
  strength: number;
  color?: string;
  onSelect?: () => void;
}) {
  const { x, z, width, depth } = ZONES[spot];
  const edge = useMemo(() => new Color(color).multiplyScalar(0.7 + strength * 1.3), [color, strength]);
  const [w, d] = [width / 2, depth / 2];
  return (
    <group position={[x, 0.08, z]}>
      <mesh rotation-x={-Math.PI / 2} {...clickable(onSelect)}>
        <planeGeometry args={[width, depth]} />
        {PENALTIES.includes(spot) ? (
          <Hatch color={color} strength={0.4 + strength * 0.5} />
        ) : (
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.05 + strength * 0.3}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        )}
      </mesh>
      <Line
        points={[[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-w, 0, -d]]}
        color={edge}
        lineWidth={1.4 + strength * 1.6}
      />
    </group>
  );
}

export function clickable(onSelect?: () => void) {
  if (!onSelect) return {};
  return {
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      // A drag that ends on a mark is a rotation, not a click.
      if (event.delta < 6) onSelect();
    },
    onPointerOver: () => {
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      document.body.style.cursor = "";
    },
  };
}
