"use client";

import { useMemo } from "react";
import { BufferAttribute, Color, LatheGeometry, Vector2 } from "three";
import type { ThreeElements } from "@react-three/fiber";
import { CHALK, LACES, LEATHER, footballRadius, isStripe } from "@/lib/football";

const STEPS = 72;

function leatherGeometry() {
  const profile = Array.from({ length: STEPS + 1 }, (_, step) => {
    const along = (step / STEPS) * 2 - 1;
    return new Vector2(footballRadius(along), along);
  });
  const geometry = new LatheGeometry(profile, 36);
  const [leather, chalk] = [new Color(LEATHER), new Color(CHALK)];
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    (isStripe(position.getY(i)) ? chalk : leather).toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

/** A ball two units long, pointing up the y axis. */
export function Football(props: ThreeElements["group"]) {
  const geometry = useMemo(() => leatherGeometry(), []);
  const laces = Array.from({ length: LACES.count }, (_, i) => (i / (LACES.count - 1)) * 2 - 1);
  return (
    <group {...props}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial vertexColors roughness={0.55} emissive="#8f4726" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0, footballRadius(0) + 0.005]}>
        <boxGeometry args={[0.035, LACES.reach * 2.1, 0.03]} />
        <meshStandardMaterial color={CHALK} />
      </mesh>
      {laces.map((place) => (
        <mesh key={place} position={[0, place * LACES.reach, footballRadius(place * LACES.reach) + 0.012]}>
          <boxGeometry args={[0.2, 0.035, 0.035]} />
          <meshStandardMaterial color={CHALK} />
        </mesh>
      ))}
    </group>
  );
}
