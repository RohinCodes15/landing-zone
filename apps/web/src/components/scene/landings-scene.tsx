"use client";

import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Color, DataTexture, LinearFilter, RedFormat, ShaderMaterial, UnsignedByteType } from "three";
import { DragControls } from "@/components/scene/drag-controls";
import { FIELD_WIDTH, Field } from "@/components/scene/field";
import { sparkFragment, usePixels } from "@/components/scene/kick";
import { LAMP } from "@/components/scene/palette";
import { SceneCanvas, useSceneTime } from "@/components/scene/scene-canvas";
import { Floodlights, Motes, Stands, Towers } from "@/components/scene/stadium";
import { readable } from "@/components/scene/team-color";
import { END_ZONE_DEPTH, FARTHEST_YARD, landingDensity } from "@/lib/landing-layout";
import type { Dot } from "@/lib/landing-layout";

const HEAT_STEPS = 240;
const DROP_SECONDS = 1.1;
const TARGET: [number, number, number] = [0, 0, 11];

const heatVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const heatFragment = /* glsl */ `
  uniform sampler2D uDensity;
  uniform vec3 uColor, uHot;
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    float heat = texture2D(uDensity, vec2(1.0 - vUv.y, 0.5)).r;
    float sides = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
    gl_FragColor = vec4(mix(uColor, uHot, heat * heat * 0.35) * (0.5 + heat * 0.7), heat * sides * 0.6 * uReveal);
  }`;

/** Glows across the full width, because the play-by-play never says how far across a kick landed. */
function Heat({ dots, color }: { dots: readonly Dot[]; color: string }) {
  const material = useRef<ShaderMaterial>(null);
  const density = useMemo(() => {
    const values = Uint8Array.from(landingDensity(dots, HEAT_STEPS), (value) => Math.round(value * 255));
    const texture = new DataTexture(values, HEAT_STEPS, 1, RedFormat, UnsignedByteType);
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }, [dots]);
  useEffect(() => () => density.dispose(), [density]);
  const uniforms = useMemo(
    () => ({
      uDensity: { value: density },
      uColor: { value: new Color(color) },
      uHot: { value: new Color(LAMP) },
      uReveal: { value: 0 },
    }),
    [density, color],
  );
  useSceneTime((time) => {
    if (material.current) material.current.uniforms.uReveal.value = Math.min(time / 2.4, 1);
  });
  const depth = FARTHEST_YARD + END_ZONE_DEPTH;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, depth / 2 - END_ZONE_DEPTH]}>
      <planeGeometry args={[FIELD_WIDTH, depth]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={heatVertex}
        fragmentShader={heatFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

const dotVertex = /* glsl */ `
  uniform float uTime, uSize, uPixels;
  attribute float aDelay;
  varying float vAlpha;
  void main() {
    float fall = clamp((uTime - aDelay) / ${DROP_SECONDS.toFixed(1)}, 0.0, 1.0);
    vec3 p = position;
    p.y += pow(1.0 - fall, 2.0) * 26.0;
    vAlpha = smoothstep(0.0, 0.25, fall);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = max(uSize * uPixels * projectionMatrix[1][1] / -view.z, 4.0);
  }`;

/** One dot per kick, raining down in order. */
function Dots({ dots, color }: { dots: readonly Dot[]; color: string }) {
  const pixels = usePixels();
  const material = useRef<ShaderMaterial>(null);
  const points = useMemo(
    () => ({
      position: new Float32Array(dots.flatMap(({ x, yard }) => [x, 0.5, yard])),
      delay: Float32Array.from(dots, (_, i) => (i / dots.length) * 2.6),
    }),
    [dots],
  );
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 0.95 },
      uPixels: { value: 400 },
      uGlow: { value: 1.7 },
      uColor: { value: new Color(color).lerp(new Color("#ffffff"), 0.35) },
    }),
    [color],
  );
  useSceneTime((time) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = time;
    material.current.uniforms.uPixels.value = pixels;
  });
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points.position, 3]} />
        <bufferAttribute attach="attributes-aDelay" args={[points.delay, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={dotVertex}
        fragmentShader={sparkFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

export default function LandingsScene({ code, color, dots }: { code: string; color: string; dots: readonly Dot[] }) {
  const glow = readable(color);
  return (
    <SceneCanvas position={[-38, 34, 58]} target={TARGET} fov={36} fog={[100, 300]}>
      <DragControls target={TARGET} />
      <Floodlights reach={46} center={[0, 0, 16]} />
      <Field endZone={{ text: code, color }} />
      <Stands />
      <Towers />
      <Motes count={260} />
      <Heat dots={dots} color={glow} />
      <Dots dots={dots} color={glow} />
    </SceneCanvas>
  );
}
