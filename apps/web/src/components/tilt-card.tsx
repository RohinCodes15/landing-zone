"use client";

import type { PointerEvent } from "react";
import { useViewMode } from "@/lib/view-mode";

const MAX_TILT = 5;

/** A glass panel that leans toward the mouse. Touch and reduced motion leave it flat. */
export function TiltCard({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const tilts = useViewMode() === "3d";

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (!tilts || event.pointerType !== "mouse") return;
    const { style } = event.currentTarget;
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
    style.setProperty("--tilt-x", `${(0.5 - y) * MAX_TILT}deg`);
    style.setProperty("--tilt-y", `${(x - 0.5) * MAX_TILT}deg`);
    style.setProperty("--glare-x", `${x * 100}%`);
    style.setProperty("--glare-y", `${y * 100}%`);
  };

  const settle = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div onPointerMove={lean} onPointerLeave={settle} className={`glass ${className}`}>
      {children}
    </div>
  );
}
