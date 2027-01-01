"use client";

import { useEffect, useRef } from "react";
import { CHALK, LACES, LEATHER, footballRadius, isStripe } from "@/lib/football";

const SIZE = 160;
const RINGS = 34;
const SIDES = 28;
const SPIN = 5;
const LIGHT = [-0.45, 0.75, 0.5] as const;

type Point = readonly [number, number, number];

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const [leather, chalk] = [LEATHER, CHALK].map(channels);

function isLace(along: number, side: number) {
  if (Math.abs(along) > LACES.reach) return false;
  return side === 0 || ((side === 1 || side === SIDES - 1) && Math.round(along * RINGS) % 2 === 0);
}

/** Leans the ball back and turns it slowly while it spins on its long axis. */
function place(along: number, angle: number, time: number): Point {
  const radius = footballRadius(along);
  const [x, y, z] = [along, radius * Math.cos(angle), radius * Math.sin(angle)];
  const yaw = 0.5 + Math.sin(time * 0.8) * 0.35;
  const [x1, z1] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
  const lean = 0.45;
  return [x1 * Math.cos(lean) - y * Math.sin(lean), x1 * Math.sin(lean) + y * Math.cos(lean), z1];
}

function draw(context: CanvasRenderingContext2D, time: number) {
  context.clearRect(-SIZE, -SIZE, SIZE * 2, SIZE * 2);
  const scale = SIZE * 0.42;
  for (let ring = 0; ring < RINGS; ring++) {
    const [a, b] = [(ring / RINGS) * 2 - 1, ((ring + 1) / RINGS) * 2 - 1];
    for (let side = 0; side < SIDES; side++) {
      const angleAt = (step: number) => (step / SIDES) * Math.PI * 2 + time * SPIN;
      const corners = [
        place(a, angleAt(side - 0.5), time),
        place(b, angleAt(side - 0.5), time),
        place(b, angleAt(side + 0.5), time),
        place(a, angleAt(side + 0.5), time),
      ];
      const [p, q, r, s] = corners;
      // The ball is convex, so skipping faces that point away is enough to draw it in order.
      const [ux, uy, uz] = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
      const [vx, vy, vz] = [s[0] - q[0], s[1] - q[1], s[2] - q[2]];
      const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const length = Math.hypot(...normal) || 1;
      if (normal[2] <= 0) continue;
      const lit = Math.max(0, normal.reduce((sum, value, axis) => sum + (value / length) * LIGHT[axis], 0));
      const middle = (a + b) / 2;
      const base = isStripe(middle) || isLace(middle, side) ? chalk : leather;
      const color = `rgb(${base.map((value) => Math.min(255, value * (0.22 + lit))).join(" ")})`;
      context.fillStyle = color;
      context.strokeStyle = color;
      context.beginPath();
      corners.forEach(([x, y]) => context.lineTo(x * scale, -y * scale));
      context.closePath();
      context.fill();
      context.stroke();
    }
  }
}

/** Drawn without three.js, because it shows while three.js is still downloading. */
export function FootballLoader() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    context.setTransform(2, 0, 0, 2, SIZE, SIZE);
    let frame = 0;
    const tick = (now: number) => {
      draw(context, still ? 0 : now / 1000);
      if (!still) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div aria-hidden="true" className="football-loader absolute inset-0 grid place-items-center">
      <canvas ref={ref} width={SIZE * 2} height={SIZE * 2} style={{ width: SIZE, height: SIZE }} />
    </div>
  );
}
