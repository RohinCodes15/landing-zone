"use client";

import { Billboard } from "@react-three/drei";
import { useMemo } from "react";
import { AdditiveBlending, Color, Group, ShaderMaterial } from "three";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float fade = clamp(1.0 - length(vUv - 0.5) * 2.0, 0.0, 1.0);
    gl_FragColor = vec4(uColor * 1.4, fade * fade * uStrength);
  }`;

/** A soft round glow that always faces the camera. Scenes can animate it through the two refs. */
export function Halo({
  position,
  color,
  radius,
  strength,
  group,
  material,
}: {
  position: [number, number, number];
  color: string;
  radius: number;
  strength: number;
  group?: React.Ref<Group>;
  material?: React.Ref<ShaderMaterial>;
}) {
  const uniforms = useMemo(
    () => ({ uColor: { value: new Color(color) }, uStrength: { value: strength } }),
    [color, strength],
  );
  return (
    <Billboard ref={group} position={position}>
      <mesh raycast={() => null}>
        <circleGeometry args={[radius, 32]} />
        <shaderMaterial
          ref={material}
          key={color}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={fragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </Billboard>
  );
}
