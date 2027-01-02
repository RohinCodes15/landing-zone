"use client";

import { useViewMode } from "@/lib/view-mode";

/** Words about the 3D view, left out when the page shows its 2D view instead. */
export function Only3D({ children }: { children: React.ReactNode }) {
  return useViewMode() === "2d" ? null : children;
}
