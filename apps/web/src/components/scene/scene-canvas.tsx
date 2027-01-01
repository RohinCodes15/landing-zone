"use client";

import { Html, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MathUtils, PerspectiveCamera } from "three";
import { NIGHT } from "@/components/scene/palette";
import { useInView } from "@/lib/use-in-view";
import { reportSceneFailure } from "@/lib/view-mode";

type Quality = "high" | "low";
type Vector = [number, number, number];

const QualityContext = createContext<Quality>("high");
export const useQuality = () => useContext(QualityContext);

const LabelLayer = createContext<React.RefObject<HTMLDivElement | null>>({ current: null });

/**
 * Text pinned to a point in the scene. Left alone, drei moves its labels to a new parent once the canvas
 * connects its events, and the first label comes out empty. A fixed parent avoids that.
 */
export function Label({
  position,
  front = false,
  children,
}: {
  position?: Vector;
  front?: boolean;
  children: React.ReactNode;
}) {
  const layer = useContext(LabelLayer);
  return (
    <Html
      center
      portal={layer as React.RefObject<HTMLDivElement>}
      position={position}
      zIndexRange={front ? [9, 8] : [5, 0]}
      className="pointer-events-none"
    >
      {children}
    </Html>
  );
}

const LOW_END = "(pointer: coarse), (max-width: 767px)";
const FEW_CORES = 4;
const startingQuality = (): Quality =>
  matchMedia(LOW_END).matches || navigator.hardwareConcurrency <= FEW_CORES ? "low" : "high";

/** Scenes are framed for this shape. Narrower ones widen the lens so nothing is cut off at the sides. */
const FRAMED_ASPECT = 1.5;
const WIDEST_FOV = 74;
/** From this width up, a glass panel covers part of the scene. */
const PANEL_WIDTH = 1024;

/** `shift` slides the picture sideways, as a share of the width, to clear a glass panel. */
function Framing({ fov, shift }: { fov: number; shift: number }) {
  const { width, height } = useThree((state) => state.size);
  const getState = useThree((state) => state.get);
  useLayoutEffect(() => {
    const { camera } = getState();
    if (!(camera instanceof PerspectiveCamera)) return;
    const half = Math.tan(MathUtils.degToRad(fov / 2));
    const widened = 2 * MathUtils.radToDeg(Math.atan((half * FRAMED_ASPECT * height) / width));
    camera.fov = MathUtils.clamp(widened, fov, WIDEST_FOV);
    if (width >= PANEL_WIDTH && shift) camera.setViewOffset(width, height, shift * width, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }, [getState, width, height, fov, shift]);
  return null;
}

/** Losing the graphics context mid-visit falls back to 2D. Unmounting also loses it, so stop listening first. */
function ContextGuard() {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", reportSceneFailure);
    return () => canvas.removeEventListener("webglcontextlost", reportSceneFailure);
  }, [canvas]);
  return null;
}

function Effects({ focus, blur }: { focus?: Vector; blur: number }) {
  const high = useQuality() === "high";
  return (
    // A new composer for each quality. Removing one effect from a live one leaves its buffers mismatched.
    <EffectComposer key={String(high)} multisampling={2}>
      {high && focus ? (
        <DepthOfField target={focus} worldFocusRange={34} bokehScale={blur} resolutionScale={0.5} />
      ) : (
        <></>
      )}
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={high ? 0.85 : 0.65} radius={0.72} />
      <Vignette offset={0.3} darkness={0.42} />
      <ToneMapping mode={ToneMappingMode.LINEAR} />
    </EffectComposer>
  );
}

export function SceneCanvas({
  children,
  position,
  target = [0, 0, 0],
  fov = 36,
  shift = 0,
  focus,
  blur = 3,
  fog = [90, 300],
}: {
  children: React.ReactNode;
  position: Vector;
  target?: Vector;
  fov?: number;
  shift?: number;
  /** The point kept sharp. Leave it out on charts, where every mark should be sharp. */
  focus?: Vector;
  blur?: number;
  fog?: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [quality, setQuality] = useState(startingQuality);
  const [visit, setVisit] = useState(0);

  // Next keeps recent pages alive but hidden, which destroys the graphics context. Start fresh on return.
  useLayoutEffect(() => () => setVisit((count) => count + 1), []);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <Canvas
        key={visit}
        shadows={quality === "high" ? "percentage" : false}
        dpr={[1, 1.5]}
        frameloop={inView ? "always" : "never"}
        camera={{ position, fov, near: 0.5, far: 600 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        onCreated={({ camera }) => camera.lookAt(...target)}
      >
        <color attach="background" args={[NIGHT]} />
        <fog attach="fog" args={[NIGHT, ...fog]} />
        <QualityContext value={quality}>
          <PerformanceMonitor onDecline={() => setQuality("low")} />
          <ContextGuard />
          <Framing fov={fov} shift={shift} />
          <LabelLayer value={ref}>{children}</LabelLayer>
          <Effects focus={focus} blur={blur} />
        </QualityContext>
      </Canvas>
    </div>
  );
}

/** Time since the scene first drew, which stands still while the scene is off screen. */
export function useSceneTime(update: (time: number, delta: number) => void) {
  const time = useRef(0);
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    time.current += step;
    update(time.current, step);
  });
}
