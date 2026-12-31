/** A strip of field with evenly spaced hash marks and a solid line at zero. */
export function Strip({
  low,
  high,
  step,
  children,
}: {
  low: number;
  high: number;
  step: number;
  children: React.ReactNode;
}) {
  const hashes = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
  return (
    <svg
      viewBox={`${low} 0 ${high - low} 20`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-5 w-full overflow-visible"
    >
      {hashes.map((hash) => (
        <path
          key={hash}
          d={`M${hash} 0V3M${hash} 17V20`}
          vectorEffect="non-scaling-stroke"
          className="stroke-current/40"
        />
      ))}
      {children}
      <path d="M0 0V20" vectorEffect="non-scaling-stroke" strokeWidth={2} className="stroke-current" />
    </svg>
  );
}

/** The center line is league average, with a hash mark every yard. */
export function YardStrip({ value, reach }: { value: number; reach: number }) {
  return (
    <Strip low={-reach} high={reach} step={1}>
      <rect
        x={Math.min(value, 0)}
        y={5}
        width={Math.abs(value)}
        height={10}
        className={value > 0 ? "fill-emerald-600" : "fill-current/50"}
      />
    </Strip>
  );
}
