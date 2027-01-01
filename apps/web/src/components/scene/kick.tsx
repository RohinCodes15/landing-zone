"use client";

import { Line } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, Group, Mesh, MeshBasicMaterial, ShaderMaterial, Vector3 } from "three";
import { Football } from "@/components/scene/football";
import { TEE } from "@/components/scene/field";
import { Halo } from "@/components/scene/halo";
import { useQuality, useSceneTime } from "@/components/scene/scene-canvas";
import { seededRandom } from "@/lib/random";

type Vector = [number, number, number];

const FLIGHT = 2.3;
const TAIL = 0.42;
const BURST = 1.5;
const UP = new Vector3(0, 1, 0);

/** Where the ball is at a point in its flight, from 0 at the tee to 1 at the landing. */
function arcPoint(from: Vector, to: Vector, height: number, t: number, out: Vector3) {
  out.set(from[0], from[1], from[2]).lerp(new Vector3(...to), t);
  out.y += 4 * height * t * (1 - t);
  return out;
}

const trailVertex = /* glsl */ `
  uniform float uT, uHeight, uSize, uPixels;
  uniform vec3 uFrom, uTo;
  attribute float aAge;
  attribute vec3 aSeed;
  varying float vAlpha;
  void main() {
    float t = uT - aAge * ${TAIL.toFixed(2)};
    vec3 p = mix(uFrom, uTo, clamp(t, 0.0, 1.0));
    p.y += 4.0 * uHeight * clamp(t, 0.0, 1.0) * (1.0 - clamp(t, 0.0, 1.0));
    p += aSeed * (0.12 + aAge * 1.5);
    vAlpha = step(0.0, t) * step(t, 1.0) * pow(1.0 - aAge, 1.6);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (1.2 - aAge) * uPixels * projectionMatrix[1][1] / -view.z;
  }`;

const burstVertex = /* glsl */ `
  uniform float uT, uSize, uPixels;
  attribute vec3 aSeed;
  varying float vAlpha;
  void main() {
    float t = clamp(uT, 0.0, 1.0);
    float reach = 1.0 - pow(1.0 - t, 3.0);
    vec3 p = aSeed * reach * 13.0;
    p.y = max(0.1, abs(aSeed.y) * (reach * 15.0) - t * t * 9.0);
    vAlpha = step(0.0, uT) * pow(1.0 - t, 1.5);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * uPixels * projectionMatrix[1][1] / -view.z;
  }`;

/** A soft round spark with a white-hot middle. Colors above 1 are what the bloom pass picks up. */
export const sparkFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uGlow;
  varying float vAlpha;
  void main() {
    float edge = pow(clamp(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0, 1.0), 1.6);
    if (edge * vAlpha < 0.01) discard;
    gl_FragColor = vec4(uColor * uGlow + pow(edge, 5.0), edge * vAlpha);
  }`;

/** Half the drawing height in pixels, which turns a size in yards into a point size. */
export function usePixels() {
  return useThree((state) => (state.size.height * state.viewport.dpr) / 2);
}

function scatter(count: number, seed: number) {
  const random = seededRandom(seed);
  const age = Float32Array.from({ length: count }, () => random());
  const direction = Float32Array.from({ length: count * 3 }, () => random() * 2 - 1);
  return { age, direction, position: new Float32Array(count * 3) };
}

/**
 * A ball flying from the tee to a landing point with a trail of sparks and a burst of light where it
 * lands. It repeats every `every` seconds, or flies once when `every` is left out.
 */
export function Kick({
  to,
  color,
  height = 24,
  delay = 0,
  every,
  ballSize = 0.9,
  burst = 0.5,
  from = TEE,
  path = true,
}: {
  to: Vector;
  color: string;
  height?: number;
  delay?: number;
  every?: number;
  ballSize?: number;
  burst?: number;
  from?: Vector;
  path?: boolean;
}) {
  const low = useQuality() === "low";
  const pixels = usePixels();
  const ball = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const trail = useRef<ShaderMaterial>(null);
  const sparks = useRef<ShaderMaterial>(null);
  const ring = useRef<Mesh>(null);
  const flash = useRef<Group>(null);
  const flashLight = useRef<ShaderMaterial>(null);

  const trailPoints = useMemo(() => scatter(low ? 140 : 420, 11), [low]);
  const burstPoints = useMemo(() => scatter(low ? 90 : 320, 5), [low]);
  const [fromX, fromY, fromZ] = from;
  const [toX, toY, toZ] = to;
  const trailUniforms = useMemo(
    () => ({
      uT: { value: -1 },
      uHeight: { value: height },
      uSize: { value: 0.36 },
      uPixels: { value: 400 },
      uGlow: { value: 2.6 },
      uFrom: { value: new Vector3(fromX, fromY, fromZ) },
      uTo: { value: new Vector3(toX, toY, toZ) },
      uColor: { value: new Color(color) },
    }),
    [height, fromX, fromY, fromZ, toX, toY, toZ, color],
  );
  const burstUniforms = useMemo(
    () => ({
      uT: { value: -1 },
      uSize: { value: 0.3 },
      uPixels: { value: 400 },
      uGlow: { value: 3.2 },
      uColor: { value: new Color(color) },
    }),
    [color],
  );
  const curve = useMemo(
    () =>
      Array.from({ length: 49 }, (_, i) =>
        arcPoint([fromX, fromY, fromZ], [toX, toY, toZ], height, i / 48, new Vector3()),
      ),
    [fromX, fromY, fromZ, toX, toY, toZ, height],
  );
  const scratch = useMemo(() => ({ here: new Vector3(), next: new Vector3() }), []);

  useSceneTime((time) => {
    const since = time - delay;
    const elapsed = every && since > 0 ? since % every : since;
    const t = elapsed / FLIGHT;
    const landed = (elapsed - FLIGHT) / BURST;

    if (trail.current) {
      trail.current.uniforms.uT.value = t;
      trail.current.uniforms.uPixels.value = pixels;
    }
    if (sparks.current) {
      sparks.current.uniforms.uT.value = landed;
      sparks.current.uniforms.uPixels.value = pixels;
    }
    if (ball.current && spin.current) {
      ball.current.visible = t > 0 && t < 1;
      const now = Math.min(Math.max(t, 0), 1);
      arcPoint(from, to, height, now, scratch.here);
      arcPoint(from, to, height, now + 0.01, scratch.next);
      ball.current.position.copy(scratch.here);
      ball.current.quaternion.setFromUnitVectors(UP, scratch.next.sub(scratch.here).normalize());
      spin.current.rotation.set(time * 9, 0, 0);
    }
    const lit = landed >= 0 && landed < 1;
    if (ring.current) {
      ring.current.visible = lit;
      ring.current.scale.setScalar(1 + (1 - (1 - landed) ** 3) * 11 * burst);
      (ring.current.material as MeshBasicMaterial).opacity = (1 - landed) ** 2;
    }
    if (flash.current && flashLight.current) {
      flash.current.visible = lit;
      flash.current.scale.setScalar(burst * (0.5 + landed));
      flashLight.current.uniforms.uStrength.value = 1.5 * (1 - landed) ** 3;
    }
  });

  const glow = useMemo(() => new Color(color).multiplyScalar(3), [color]);

  return (
    <>
      {path && <Line points={curve} color={color} lineWidth={1} transparent opacity={0.28} depthWrite={false} />}
      <group ref={ball} visible={false}>
        <group ref={spin} scale={ballSize}>
          <Football />
        </group>
      </group>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[trailPoints.position, 3]} />
          <bufferAttribute attach="attributes-aAge" args={[trailPoints.age, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[trailPoints.direction, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={trail}
          key={`${color}-${toX}-${toZ}`}
          uniforms={trailUniforms}
          vertexShader={trailVertex}
          fragmentShader={sparkFragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
      <group position={to} scale={burst}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[burstPoints.position, 3]} />
            <bufferAttribute attach="attributes-aSeed" args={[burstPoints.direction, 3]} />
          </bufferGeometry>
          <shaderMaterial
            ref={sparks}
            key={color}
            uniforms={burstUniforms}
            vertexShader={burstVertex}
            fragmentShader={sparkFragment}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </points>
      </group>
      <mesh ref={ring} position={[toX, toY + 0.15, toZ]} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.93, 1, 96]} />
        <meshBasicMaterial color={glow} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <Halo group={flash} material={flashLight} position={[toX, toY + 0.6, toZ]} color={color} radius={11} strength={0} />
    </>
  );
}
