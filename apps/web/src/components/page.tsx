import { ViewTransition } from "react";

/** Goes in each page file, because layouts stay put and never play an enter or exit. */
export function Page({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

/** The readable column. Stages sit outside it, edge to edge. */
export function Column({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}
