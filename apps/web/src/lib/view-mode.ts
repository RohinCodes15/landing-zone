import { useSyncExternalStore } from "react";

/** "pending" is the server render, before the browser says what it can draw. */
export type ViewMode = "pending" | "2d" | "3d";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const STORAGE_KEY = "landing-zone-3d";

const listeners = new Set<() => void>();
let sceneFailed = false;
let turnedOff: boolean | undefined;
let webgl: boolean | undefined;

const notify = () => listeners.forEach((listener) => listener());

function supportsWebGL() {
  if (webgl === undefined) {
    // A software renderer would be too slow to be worth it, so it counts as unsupported.
    const context = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    webgl = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}

function readTurnedOff() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false; // Storage can be blocked. The choice then lasts until the page reloads.
  }
}

const isTurnedOff = () => (turnedOff ??= readTurnedOff());

const canShow3D = () => !sceneFailed && !matchMedia(REDUCED_MOTION).matches && supportsWebGL();

function subscribe(listener: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  listeners.add(listener);
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

export const useViewMode = () =>
  useSyncExternalStore<ViewMode>(
    subscribe,
    () => (canShow3D() && !isTurnedOff() ? "3d" : "2d"),
    () => "pending",
  );

export const useCanShow3D = () => useSyncExternalStore(subscribe, canShow3D, () => false);

export function set3D(on: boolean) {
  turnedOff = !on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Storage can be blocked. The choice still applies to this visit.
  }
  notify();
}

/** Shows the 2D views for the rest of the visit after a scene crashes or loses its graphics context. */
export function reportSceneFailure() {
  sceneFailed = true;
  notify();
}
