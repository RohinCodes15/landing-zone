"use client";

import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, InstancedMesh, Object3D, ShaderMaterial, Vector3 } from "three";
import { DragControls } from "@/components/scene/drag-controls";
import { ICE, LAMP } from "@/components/scene/palette";
import { Label, SceneCanvas, useSceneTime } from "@/components/scene/scene-canvas";
import { Floodlights, Motes } from "@/components/scene/stadium";
import { BOOTSTRAP, DRAW_SCALE, stackDraws } from "@/lib/bootstrap";
import { seededRandom } from "@/lib/random";

const WIDTH = 46;
const BALL = 0.8;
const FLIGHT = 1.5;
const LAUNCHES = 9;
const SEGMENTS = 28;
const TARGET: [number, number, number] = [0, 7, 0];

const across = (value: number) => ((value - DRAW_SCALE.least) / (DRAW_SCALE.most - DRAW_SCALE.least) - 0.5) * WIDTH;

const arcVertex = /* glsl */ `
  uniform float uTime;
  attribute float aT, aDelay, aInside;
  varying float vAlpha;
  varying float vInside;
  void main() {
    float head = (uTime - aDelay) / ${FLIGHT.toFixed(1)};
    float fresh = 1.0 - smoothstep(1.0, 2.6, head);
    vAlpha = step(aT, head) * (0.07 + 0.4 * fresh);
    vInside = aInside;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const arcFragment = /* glsl */ `
  uniform vec3 uIn, uOut;
  varying float vAlpha, vInside;
  void main() {
    gl_FragColor = vec4(mix(uOut, uIn, vInside) * 1.3, vAlpha);
  }`;

type Flight = { from: Vector3; to: Vector3; lift: number; delay: number; inside: boolean };

function arcAt({ from, to, lift }: Flight, t: number, out: Vector3) {
  out.lerpVectors(from, to, t);
  out.y += 4 * lift * t * (1 - t);
  return out;
}

/** Each resample is one arc. It lands on the average it produced and stacks on earlier ones. */
function planFlights(): Flight[] {
  const random = seededRandom(31);
  return stackDraws().map(({ value, level }, i, all) => ({
    from: new Vector3((random() - 0.5) * 16, 0.5, 46 + random() * 10),
    to: new Vector3(across(value), 0.5 + level * BALL * 1.02, 0),
    lift: 15 + random() * 11,
    delay: (i / all.length) * LAUNCHES,
    inside: value >= BOOTSTRAP.low && value <= BOOTSTRAP.high,
  }));
}

function Arcs({ flights }: { flights: readonly Flight[] }) {
  const material = useRef<ShaderMaterial>(null);
  const lines = useMemo(() => {
    const [position, t, delay, inside]: number[][] = [[], [], [], []];
    const point = new Vector3();
    for (const flight of flights) {
      for (let i = 0; i < SEGMENTS; i++) {
        for (const step of [i / SEGMENTS, (i + 1) / SEGMENTS]) {
          position.push(...arcAt(flight, step, point).toArray());
          t.push(step);
          delay.push(flight.delay);
          inside.push(flight.inside ? 1 : 0);
        }
      }
    }
    return [position, t, delay, inside].map((values) => new Float32Array(values));
  }, [flights]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uIn: { value: new Color(ICE) }, uOut: { value: new Color("#a9bdc4") } }),
    [],
  );
  useSceneTime((time) => {
    if (material.current) material.current.uniforms.uTime.value = time;
  });
  const [position, t, delay, inside] = lines;
  return (
    <lineSegments frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[position, 3]} />
        <bufferAttribute attach="attributes-aT" args={[t, 1]} />
        <bufferAttribute attach="attributes-aDelay" args={[delay, 1]} />
        <bufferAttribute attach="attributes-aInside" args={[inside, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={arcVertex}
        fragmentShader={arcFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </lineSegments>
  );
}

function Balls({ flights, inside }: { flights: readonly Flight[]; inside: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  const mine = useMemo(() => flights.filter((flight) => flight.inside === inside), [flights, inside]);
  const helper = useMemo(() => new Object3D(), []);
  useSceneTime((time) => {
    if (!mesh.current) return;
    mine.forEach((flight, i) => {
      const t = (time - flight.delay) / FLIGHT;
      arcAt(flight, Math.min(Math.max(t, 0), 1), helper.position);
      helper.scale.setScalar(t > 0 ? BALL / 2 : 0);
      helper.updateMatrix();
      mesh.current?.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  const color = inside ? ICE : "#a9bdc4";
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, mine.length]} castShadow frustumCulled={false}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={inside ? 0.9 : 0.15} roughness={0.4} />
    </instancedMesh>
  );
}

function Marker({ value, label }: { value: number; label: string }) {
  return (
    <Label position={[across(value), -1.6, 2.5]}>
      <div className="scene-label text-center">
        <span className="block text-base leading-none font-bold">{value.toFixed(3)}</span>
        <span className="block text-xs whitespace-nowrap">{label}</span>
      </div>
    </Label>
  );
}

export default function BootstrapScene() {
  const flights = useMemo(() => planFlights(), []);
  const [low, high] = [across(BOOTSTRAP.low), across(BOOTSTRAP.high)];
  const lamp = useMemo(() => new Color(LAMP).multiplyScalar(1.6), []);
  return (
    <SceneCanvas position={[20, 19, 54]} target={TARGET} fov={38} fog={[80, 220]}>
      <DragControls target={TARGET} />
      <Floodlights reach={46} center={[0, 0, 0]} />
      <Motes count={200} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow position-z={20}>
        <planeGeometry args={[WIDTH + 14, 70]} />
        <meshStandardMaterial color="#143f2c" roughness={1} />
      </mesh>
      <Arcs flights={flights} />
      <Balls flights={flights} inside />
      <Balls flights={flights} inside={false} />
      <mesh position={[(low + high) / 2, 8, 0]}>
        <boxGeometry args={[high - low, 16, 2.4]} />
        <meshBasicMaterial color={ICE} transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <mesh position={[across(BOOTSTRAP.average), 8.5, 0]}>
        <boxGeometry args={[0.14, 17, 0.14]} />
        <meshBasicMaterial color={lamp} toneMapped={false} />
      </mesh>
      <Marker value={BOOTSTRAP.low} label="Range starts" />
      <Marker value={BOOTSTRAP.average} label="Average" />
      <Marker value={BOOTSTRAP.high} label="Range ends" />
    </SceneCanvas>
  );
}
