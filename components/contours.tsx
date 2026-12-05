/**
 * Topographic contour lines, generated deterministically so server and
 * client render identical markup. Used as the map texture behind the hero
 * and section headers.
 */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function ring(cx: number, cy: number, r: number, wobble: number, rand: () => number, points = 28) {
  const pts: [number, number][] = [];
  const phase = rand() * Math.PI * 2;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const k = 1 + wobble * (Math.sin(a * 3 + phase) * 0.6 + Math.sin(a * 5 + phase * 1.7) * 0.4);
    pts.push([cx + Math.cos(a) * r * k * 1.35, cy + Math.sin(a) * r * k]);
  }
  // Smooth closed Catmull-Rom → cubic Bézier path.
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

export function Contours({
  seed = 7,
  hills = [
    [260, 220, 9],
    [820, 140, 7],
    [640, 470, 8],
    [1120, 380, 6]
  ],
  className,
  strokeOpacity = 1,
  animated = false
}: {
  seed?: number;
  hills?: [number, number, number][];
  className?: string;
  strokeOpacity?: number;
  /** Draw the lines in on first load (the hero's one orchestrated moment). */
  animated?: boolean;
}) {
  const rand = rng(seed);
  const paths: { d: string; index: boolean }[] = [];
  for (const [cx, cy, rings] of hills) {
    for (let i = 1; i <= rings; i++) {
      paths.push({ d: ring(cx, cy, i * 26, 0.12 + i * 0.012, rand), index: i % 4 === 0 });
    }
  }
  return (
    <svg
      viewBox="0 0 1400 620"
      preserveAspectRatio="xMidYMid slice"
      className={[className, animated && "contours-draw"].filter(Boolean).join(" ")}
      aria-hidden
      focusable="false"
    >
      <g fill="none" stroke="var(--contour)" strokeOpacity={strokeOpacity}>
        {paths.map((p, i) => (
          <path key={i} d={p.d} strokeWidth={p.index ? 1.4 : 0.8} pathLength={animated ? 1 : undefined} style={animated ? ({ "--i": i } as React.CSSProperties) : undefined} />
        ))}
      </g>
    </svg>
  );
}

/** Map grid references along the edges of a map panel (A–H across, 1–4 down). */
export function GridRefs({ cols = 8, rows = 4 }: { cols?: number; rows?: number }) {
  const letters = "ABCDEFGHIJKL".slice(0, cols).split("");
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none text-[0.7rem] text-muted/70">
      <div className="absolute inset-x-0 top-2 flex justify-around">
        {letters.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      <div className="absolute inset-y-0 left-2 flex flex-col justify-around">
        {Array.from({ length: rows }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
    </div>
  );
}
