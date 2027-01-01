"use client";

import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  ShaderMaterial,
  Vector3,
} from "three";
import { sparkFragment, usePixels } from "@/components/scene/kick";
import { LAMP } from "@/components/scene/palette";
import { useQuality, useSceneTime } from "@/components/scene/scene-canvas";
import { seededRandom } from "@/lib/random";

const FIELD_CENTER = 50;
const TOWERS = [
  [-58, -34],
  [58, -34],
  [-64, 50],
  [64, 50],
  [-58, 134],
  [58, 134],
] as const;
const TOWER_HEIGHT = 46;

const BOWL_SIDES = 96;
const BOWL_ROWS = 16;

/** The bowl is a rounded rectangle that climbs one step per row. */
function bowlPoint(turn: number, row: number, out: Vector3) {
  const angle = turn * Math.PI * 2;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const round = (value: number) => Math.sign(value) * Math.abs(value) ** 0.55;
  return out.set(round(cos) * (41 + row * 1.9), 1.5 + row * 1.35, FIELD_CENTER + round(sin) * (74 + row * 1.9));
}

function bowlGeometry() {
  const positions: number[] = [];
  const corners = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const face = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => {
    for (const point of [a, b, c, a, c, d]) positions.push(point.x, point.y, point.z);
  };
  for (let side = 0; side < BOWL_SIDES; side++) {
    const [left, right] = [side / BOWL_SIDES, (side + 1) / BOWL_SIDES];
    for (let row = 0; row < BOWL_ROWS; row++) {
      const [a, b, c, d] = corners;
      bowlPoint(left, row, a);
      bowlPoint(right, row, b);
      bowlPoint(right, row + 1, c).setY(b.y);
      bowlPoint(left, row + 1, d).setY(a.y);
      face(a, b, c, d);
      const [stepC, stepD] = [bowlPoint(right, row + 1, new Vector3()), bowlPoint(left, row + 1, new Vector3())];
      face(d, c, stepC, stepD);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.computeVertexNormals();
  return geometry;
}

const crowdVertex = /* glsl */ `
  uniform float uTime, uSize, uPixels;
  attribute float aPhase;
  varying float vAlpha;
  void main() {
    float blink = pow(max(0.0, sin(uTime * 0.5 + aPhase * 90.0)), 160.0);
    vAlpha = 0.1 + aPhase * aPhase * 0.4 + blink;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (0.5 + aPhase * 0.5 + blink * 0.8) * uPixels * projectionMatrix[1][1] / -view.z;
  }`;

/** The stands, with a crowd of phone lights and the odd camera flash. */
export function Stands() {
  const low = useQuality() === "low";
  const pixels = usePixels();
  const crowd = useRef<ShaderMaterial>(null);
  const bowl = useMemo(() => bowlGeometry(), []);
  const seats = useMemo(() => {
    const random = seededRandom(21);
    const count = low ? 1200 : 4200;
    const position = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const point = new Vector3();
    for (let i = 0; i < count; i++) {
      bowlPoint(random(), Math.floor(random() * BOWL_ROWS), point).toArray(position, i * 3);
      position[i * 3 + 1] += 0.9;
      phase[i] = random();
    }
    return { position, phase };
  }, [low]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 0.36 },
      uPixels: { value: 400 },
      uGlow: { value: 1.5 },
      uColor: { value: new Color("#cfe6ff") },
    }),
    [],
  );
  useSceneTime((time) => {
    if (!crowd.current) return;
    crowd.current.uniforms.uTime.value = time;
    crowd.current.uniforms.uPixels.value = pixels;
  });
  return (
    <>
      <mesh geometry={bowl}>
        <meshStandardMaterial color="#31566a" emissive="#0d2430" roughness={1} side={DoubleSide} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[seats.position, 3]} />
          <bufferAttribute attach="attributes-aPhase" args={[seats.phase, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={crowd}
          uniforms={uniforms}
          vertexShader={crowdVertex}
          fragmentShader={sparkFragment}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </>
  );
}

const beamVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  varying float vNear;
  void main() {
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-view.xyz);
    // Fades out beside the camera, where the edge of the cone would show.
    vNear = smoothstep(25.0, 80.0, -view.z);
    gl_Position = projectionMatrix * view;
  }`;

const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal, vView;
  varying float vNear;
  void main() {
    // Antialiasing can sample just past the edge, and pow() of a negative number would blacken the scene.
    float edge = pow(clamp(abs(dot(vNormal, vView)), 0.0, 1.0), 2.2);
    gl_FragColor = vec4(uColor, edge * pow(clamp(vUv.y, 0.0, 1.0), 2.6) * vNear * 0.2);
  }`;

const BEAM = { length: 78, radius: 25 };
const LAMP_GRID = Array.from({ length: 18 }, (_, i) => [(i % 6) - 2.5, Math.floor(i / 6) - 1] as const);

function Tower({ x, z, beam }: { x: number; z: number; beam: boolean }) {
  const lamp = useMemo(() => new Color(LAMP).multiplyScalar(5), []);
  const uniforms = useMemo(() => ({ uColor: { value: new Color(LAMP) } }), []);
  const aim = useMemo(() => {
    const direction = new Vector3(-x * 0.9, -TOWER_HEIGHT, (FIELD_CENTER - z) * 0.45).normalize();
    return {
      yaw: Math.atan2(direction.x, direction.z),
      pitch: -Math.asin(direction.y) * 0.55,
      beamPitch: Math.acos(direction.y) - Math.PI,
    };
  }, [x, z]);
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={TOWER_HEIGHT / 2}>
        <cylinderGeometry args={[0.45, 0.9, TOWER_HEIGHT, 8]} />
        <meshStandardMaterial color="#2a4350" roughness={0.6} metalness={0.4} />
      </mesh>
      <group position-y={TOWER_HEIGHT + 1.5} rotation-y={aim.yaw}>
        <group rotation-x={aim.pitch}>
          <mesh position-z={-0.4}>
            <boxGeometry args={[11.5, 6, 0.5]} />
            <meshStandardMaterial color="#1b2f3a" roughness={0.7} />
          </mesh>
          {LAMP_GRID.map(([column, row]) => (
            <mesh key={`${column} ${row}`} position={[column * 1.8, row * 1.8, 0]}>
              <circleGeometry args={[0.72, 16]} />
              <meshBasicMaterial color={lamp} toneMapped={false} fog={false} />
            </mesh>
          ))}
        </group>
        {beam && (
          <group rotation-x={-aim.beamPitch}>
            <mesh position-y={-BEAM.length / 2}>
              <coneGeometry args={[BEAM.radius, BEAM.length, 40, 1, true]} />
              <shaderMaterial
                uniforms={uniforms}
                vertexShader={beamVertex}
                fragmentShader={beamFragment}
                transparent
                depthWrite={false}
                side={DoubleSide}
                blending={AdditiveBlending}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

export function Towers() {
  const low = useQuality() === "low";
  return TOWERS.map(([x, z], i) => <Tower key={`${x} ${z}`} x={x} z={z} beam={!low || i % 2 === 0} />);
}

/** Warm floodlight from one side casts the shadows. Cool light from the other fills them in. */
export function Floodlights({ center = [0, 0, 20], reach = 48 }: { center?: [number, number, number]; reach?: number }) {
  return (
    <>
      <hemisphereLight args={["#a9cde2", "#0b2016", 0.7]} />
      <directionalLight
        castShadow
        position={[center[0] - 46, 54, center[2] - 30]}
        color={LAMP}
        intensity={2.4}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={7}
        shadow-bias={-0.0006}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-far={190}
        target-position={center}
      />
      <directionalLight position={[60, 40, 90]} color="#8fc4ff" intensity={0.7} />
    </>
  );
}

const moteVertex = /* glsl */ `
  uniform float uTime, uSize, uPixels;
  attribute float aPhase;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.16 + aPhase * 30.0) * 3.5;
    p.y = mod(p.y + uTime * (0.25 + aPhase * 0.5), 38.0);
    p.z += cos(uTime * 0.12 + aPhase * 50.0) * 3.5;
    vAlpha = (0.22 + 0.4 * aPhase) * smoothstep(0.0, 4.0, p.y) * (1.0 - smoothstep(28.0, 38.0, p.y));
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = min(uSize * uPixels * projectionMatrix[1][1] / -view.z, 14.0);
  }`;

/** Dust hanging in the floodlights. */
export function Motes({ count = 700 }: { count?: number }) {
  const low = useQuality() === "low";
  const pixels = usePixels();
  const material = useRef<ShaderMaterial>(null);
  const motes = useMemo(() => {
    const random = seededRandom(9);
    const total = low ? Math.round(count * 0.35) : count;
    return {
      position: Float32Array.from({ length: total * 3 }, (_, i) => {
        const axis = i % 3;
        return axis === 0 ? (random() - 0.5) * 90 : axis === 1 ? random() * 38 : random() * 130 - 15;
      }),
      phase: Float32Array.from({ length: total }, () => random()),
    };
  }, [low, count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 0.2 },
      uPixels: { value: 400 },
      uGlow: { value: 1.4 },
      uColor: { value: new Color(LAMP) },
    }),
    [],
  );
  useSceneTime((time) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = time;
    material.current.uniforms.uPixels.value = pixels;
  });
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[motes.position, 3]} />
        <bufferAttribute attach="attributes-aPhase" args={[motes.phase, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={moteVertex}
        fragmentShader={sparkFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
