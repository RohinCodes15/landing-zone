"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import { MathUtils } from "three";
import { useTakeTurn } from "@/components/stage";

const TURN_SPEED = 5;
const SMALLEST_TURN = 0.0005;

/** Drag sideways to rotate. Vertical swipes still scroll the page on a phone. */
export function DragControls({ target, drift = false }: { target: [number, number, number]; drift?: boolean }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [touched, setTouched] = useState(false);
  const takeTurn = useTakeTurn();
  const canvas = useThree((state) => state.gl.domElement);

  // The controls switch off every touch gesture when they connect. This runs just after that.
  useEffect(() => {
    canvas.style.setProperty("touch-action", "pan-y");
  }, [canvas]);

  useFrame((_, delta) => {
    const step = takeTurn(1 - Math.exp(-TURN_SPEED * delta));
    if (!controls.current || Math.abs(step) < SMALLEST_TURN) return;
    controls.current.setAzimuthalAngle(controls.current.getAzimuthalAngle() + step);
  });

  return (
    <OrbitControls
      ref={controls}
      domElement={canvas}
      target={target}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={MathUtils.degToRad(25)}
      maxPolarAngle={MathUtils.degToRad(82)}
      autoRotate={drift && !touched}
      autoRotateSpeed={0.35}
      onStart={() => setTouched(true)}
    />
  );
}
