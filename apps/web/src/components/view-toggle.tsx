"use client";

import { set3D, useCanShow3D, useViewMode } from "@/lib/view-mode";

/** Stops every moving scene at once and shows the 2D views instead. */
export function ViewToggle() {
  const available = useCanShow3D();
  const on = useViewMode() === "3d";
  if (!available) return null;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set3D(!on)}
      className="cursor-pointer rounded-full border border-chalk/40 px-3 py-1 text-sm hover:bg-chalk/10"
    >
      3D view {on ? "on" : "off"}
    </button>
  );
}
