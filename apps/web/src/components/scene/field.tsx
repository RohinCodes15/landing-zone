"use client";

import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { useQuality } from "@/components/scene/scene-canvas";
import { CHALK, TURF_DARK, TURF_LIGHT } from "@/components/scene/palette";
import { seededRandom } from "@/lib/random";

/**
 * One unit is one yard. The receiving team's goal line is at z = 0 with its end zone behind it, so a
 * yard line on its half is the same number on the z axis. Kicks from the 35 leave from z = 65.
 */
export const FIELD_WIDTH = 53.3;
const FIELD_LENGTH = 120;
const END_ZONE = 10;
export const HALF_WIDTH = FIELD_WIDTH / 2;
export const TEE: [number, number, number] = [0, 0.4, 65];

/** Hash marks sit 70 feet 9 inches from each sideline. */
const HASH = HALF_WIDTH - 23.58;
const APRON = 7;

type EndZone = { text: string; color: string };

function paint(scale: number, endZone: EndZone) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(FIELD_WIDTH * scale);
  canvas.height = FIELD_LENGTH * scale;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const display = getComputedStyle(document.documentElement).getPropertyValue("--type-display");
  const across = (x: number) => (x + HALF_WIDTH) * scale;
  const down = (z: number) => (z + END_ZONE) * scale;

  for (let z = -END_ZONE; z < FIELD_LENGTH - END_ZONE; z += 5) {
    context.fillStyle = (z / 5) % 2 === 0 ? TURF_DARK : TURF_LIGHT;
    context.fillRect(0, down(z), canvas.width, 5 * scale);
  }

  const random = seededRandom(3);
  for (let blade = 0; blade < 26000; blade++) {
    context.fillStyle = random() > 0.5 ? "rgb(190 255 200 / 0.05)" : "rgb(0 20 8 / 0.09)";
    context.fillRect(random() * canvas.width, random() * canvas.height, scale * 0.12, scale * 0.45);
  }

  context.globalAlpha = 0.55;
  context.fillStyle = endZone.color;
  context.fillRect(0, 0, canvas.width, down(0));
  context.globalAlpha = 0.9;
  context.fillStyle = CHALK;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `700 ${6.4 * scale}px ${display}`;
  context.letterSpacing = `${scale * 1.2}px`;
  context.fillText(endZone.text, across(0), down(-4.7), FIELD_WIDTH * 0.86 * scale);
  context.letterSpacing = "0px";

  context.strokeStyle = CHALK;
  const line = (x1: number, z1: number, x2: number, z2: number, width: number) => {
    context.lineWidth = width * scale;
    context.beginPath();
    context.moveTo(across(x1), down(z1));
    context.lineTo(across(x2), down(z2));
    context.stroke();
  };
  for (let z = 0; z <= 100; z += 5) {
    line(-HALF_WIDTH, z, HALF_WIDTH, z, z % 100 === 0 ? 0.5 : 0.18);
  }
  for (let z = 1; z < 100; z++) {
    for (const x of [-HASH, HASH]) line(x - 0.33, z, x + 0.33, z, 0.14);
    for (const x of [-1, 1]) line(x * (HALF_WIDTH - 0.6), z, x * (HALF_WIDTH - 1.5), z, 0.14);
  }
  context.font = `700 ${3.4 * scale}px ${display}`;
  for (let z = 10; z <= 90; z += 10) {
    const digits = String(Math.min(z, 100 - z)).split("");
    for (const side of [-1, 1]) {
      context.save();
      context.translate(across(side * (HALF_WIDTH - 8.5)), down(z));
      context.rotate((side * -Math.PI) / 2);
      context.fillText(digits[0], -1.75 * scale, 0);
      context.fillText(digits[1], 1.75 * scale, 0);
      context.restore();
    }
  }
  context.lineWidth = 1.6 * scale;
  context.strokeRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

export function Field({ endZone = { text: "END ZONE", color: "#0f3a4f" } }: { endZone?: EndZone }) {
  const high = useQuality() === "high";
  const { text, color } = endZone;
  const texture = useMemo(() => {
    const painted = new CanvasTexture(paint(high ? 26 : 14, { text, color }));
    painted.colorSpace = SRGBColorSpace;
    painted.anisotropy = 16;
    return painted;
  }, [high, text, color]);
  useEffect(() => () => texture.dispose(), [texture]);

  const centerZ = FIELD_LENGTH / 2 - END_ZONE;
  return (
    <group rotation-x={-Math.PI / 2} position-z={centerZ}>
      <mesh receiveShadow>
        <planeGeometry args={[FIELD_WIDTH, FIELD_LENGTH]} />
        <meshStandardMaterial map={texture} roughness={0.92} />
      </mesh>
      <mesh position-z={-0.05} receiveShadow>
        <planeGeometry args={[FIELD_WIDTH + APRON * 2, FIELD_LENGTH + APRON * 2]} />
        <meshStandardMaterial color="#123524" roughness={1} />
      </mesh>
    </group>
  );
}
