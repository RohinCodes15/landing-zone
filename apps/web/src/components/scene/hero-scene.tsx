"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3 } from "three";
import { Field } from "@/components/scene/field";
import { Kick } from "@/components/scene/kick";
import { ICE, LAMP } from "@/components/scene/palette";
import { SceneCanvas } from "@/components/scene/scene-canvas";
import { Floodlights, Motes, Stands, Towers } from "@/components/scene/stadium";
import { GlowZone } from "@/components/scene/zones";

const SECONDS_PER_LAP = 150;
const LOOK_AT = new Vector3(0, 7, 26);

/** Circles the inside of the bowl, starting behind the kicker. */
function OrbitingCamera() {
  const time = useRef(0);
  useFrame(({ camera }, delta) => {
    time.current += Math.min(delta, 0.1);
    const angle = 0.42 + (time.current / SECONDS_PER_LAP) * Math.PI * 2;
    camera.position.set(Math.sin(angle) * 36, 11 + Math.sin(angle * 2) * 2.5, 42 + Math.cos(angle) * 58);
    camera.lookAt(LOOK_AT);
  });
  return null;
}

export default function HeroScene() {
  return (
    <SceneCanvas position={[15, 13, 95]} target={[0, 7, 26]} fov={44} focus={[0, 2, 14]} blur={2.6} fog={[70, 260]}>
      <OrbitingCamera />
      <Floodlights reach={62} center={[0, 0, 30]} />
      <Field />
      <Stands />
      <Towers />
      <Motes />
      <GlowZone spot="deep" strength={0.5} />
      <GlowZone spot="middle" strength={0.2} />
      <Kick to={[-6, 0.3, 5]} color={LAMP} every={7} delay={0.6} height={26} ballSize={1.1} path={false} />
      <Kick to={[9, 0.3, 14]} color={ICE} every={7} delay={4.1} height={23} ballSize={1.1} path={false} />
    </SceneCanvas>
  );
}
