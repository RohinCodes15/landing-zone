"use client";

import { Component, createContext, useCallback, useContext, useRef } from "react";
import { FootballLoader } from "@/components/football-loader";
import { useInView } from "@/lib/use-in-view";
import { reportSceneFailure, useViewMode } from "@/lib/view-mode";

const TURN = Math.PI / 8;

/** Hands a scene the next share of the rotation that the turn buttons have asked for, in radians. */
type TakeTurn = (share: number) => number;
const TurnContext = createContext<TakeTurn>(() => 0);
export const useTakeTurn = () => useContext(TurnContext);

class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("3D scene failed, showing the 2D view", error);
    reportSceneFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Shows a 3D scene where the browser can, and the 2D view everywhere else.
 * The scene is hidden from assistive technology, so its page must also give the same facts as text.
 */
export function Stage({
  scene,
  flat = null,
  className,
  turnable = false,
}: {
  scene: React.ReactNode;
  flat?: React.ReactNode;
  className: string;
  turnable?: boolean;
}) {
  const mode = useViewMode();
  const ref = useRef<HTMLDivElement>(null);
  const turnRef = useRef(0);
  const near = useInView(ref, "400px");
  const takeTurn = useCallback<TakeTurn>((share) => {
    const step = turnRef.current * share;
    turnRef.current -= step;
    return step;
  }, []);

  if (mode === "2d") return flat;

  return (
    <>
      {/* Before scripts run, CSS picks the loading ball or the 2D view, so neither one flashes. */}
      {mode === "pending" && <div className="stage-flat">{flat}</div>}
      <div ref={ref} className={`${mode === "pending" ? "stage-pending" : ""} ${className}`}>
        <div aria-hidden="true" className="absolute inset-0">
          {mode === "3d" && near ? (
            <TurnContext value={takeTurn}>
              <SceneBoundary>{scene}</SceneBoundary>
            </TurnContext>
          ) : (
            <FootballLoader />
          )}
        </div>
        {turnable && mode === "3d" && (
          <div className="absolute bottom-12 left-4 z-10 flex gap-2">
            {[
              { label: "Turn the view left", path: "M14 5 7 12l7 7", by: -TURN },
              { label: "Turn the view right", path: "m10 5 7 7-7 7", by: TURN },
            ].map(({ label, path, by }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => {
                  turnRef.current += by;
                }}
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-chalk/40 bg-night/80 hover:bg-stand"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2">
                  <path d={path} />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
