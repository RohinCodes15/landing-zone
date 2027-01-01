"use client";

import { useEffect, useRef } from "react";
import { seededRandom } from "@/lib/random";
import { useViewMode } from "@/lib/view-mode";

const PIXELS_PER_MOTE = 26000;
const MAX_MOTES = 70;

/** Slow motes of light behind every page. A plain 2D canvas, so it needs no second graphics context. */
export function AmbientDust() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useViewMode() === "3d";

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!on || !canvas || !context) return;

    const random = seededRandom(7);
    const motes = Array.from({ length: MAX_MOTES }, () => ({
      x: random(),
      y: random(),
      depth: 0.3 + random() * 0.7,
      phase: random() * Math.PI * 2,
    }));
    const fit = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    };
    fit();
    addEventListener("resize", fit);

    let frame = 0;
    const tick = (now: number) => {
      const { width, height } = canvas;
      const time = now / 1000;
      context.clearRect(0, 0, width, height);
      for (const { x, y, depth, phase } of motes.slice(0, (width * height) / PIXELS_PER_MOTE)) {
        const left = (((x + (time * depth) / 220 + Math.sin(time / 6 + phase) / 90) % 1) + 1) % 1;
        const top = (((y - (time * depth) / 130) % 1) + 1) % 1;
        context.globalAlpha = depth * (0.16 + 0.12 * Math.sin(time / 2 + phase));
        context.fillStyle = "#ffe7b8";
        context.beginPath();
        context.arc(left * width, top * height, depth * 1.7, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", fit);
    };
  }, [on]);

  return on ? <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 size-full" /> : null;
}
