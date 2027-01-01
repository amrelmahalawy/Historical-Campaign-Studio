import type { ReactNode } from "react";
import { TAG_NAMES, type TagStyle } from "@/lib/dogtags";

/*
  Identity tags by nation, drawn as SVG after the real WWII objects (design section 13).
  Metal is gradients; stamped text is three layered copies (highlight, shadow, face) so it
  reads as raised (US, embossed from behind) or struck in (everything else); a fractal-noise
  filter and a few seeded scratches give the wear. Pure markup, so it renders on the server.
  The set tilts a little on hover (.dog-tags in globals.css), never under reduced motion.
  Lines come from lib/dogtags.ts stampLines(), which never includes religion.
*/

const STAMP = "'Consolas', 'Lucida Console', 'Courier New', ui-monospace, monospace";
const HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Chalkboard SE', cursive";

type Relief = "raised" | "struck" | "pressed";

/** One stamped line: highlight and shadow copies under the face, offset by the light from the top left. */
function Stamped({
  x,
  y,
  text,
  size,
  relief,
  face,
  anchor = "middle",
  spacing = 0,
  maxWidth
}: {
  x: number;
  y: number;
  text: string;
  size: number;
  relief: Relief;
  face: string;
  anchor?: "start" | "middle";
  spacing?: number;
  /** Squeeze the line to this width if it could run wider (never stretched). */
  maxWidth?: number;
}) {
  if (!text) return null;
  // Monospace stamping is at most 0.6 em a character; past the width, squeeze it to fit.
  const squeeze = maxWidth !== undefined && text.length * (size * 0.6 + spacing) > maxWidth;
  const common = {
    x,
    y,
    fontFamily: STAMP,
    fontWeight: 700,
    fontSize: size,
    textAnchor: anchor,
    letterSpacing: spacing,
    ...(squeeze ? { textLength: maxWidth, lengthAdjust: "spacingAndGlyphs" as const } : {}),
    style: { whiteSpace: "pre" as const }
  };
  const d = size * 0.07;
  // Raised letters catch light on their top-left edge; struck letters on their lower-right lip.
  const light = relief === "raised" ? -d : d;
  const dark = relief === "raised" ? d * 1.3 : -d;
  return (
    <g aria-hidden>
      <text {...common} x={x + light} y={y + light} fill="#ffffff" fillOpacity={relief === "pressed" ? 0.18 : 0.85}>
        {text}
      </text>
      <text {...common} x={x + dark} y={y + dark} fill="#000000" fillOpacity={relief === "pressed" ? 0.45 : relief === "raised" ? 0.62 : 0.5}>
        {text}
      </text>
      <text {...common} fill={face}>
        {text}
      </text>
    </g>
  );
}

/** A small deterministic random sequence, so wear marks don't change between renders. */
function seeded(key: string) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Fine scratches inside a w x h box. */
function Scratches({ seed, w, h, n = 7, color = "#ffffff", opacity = 0.35 }: { seed: string; w: number; h: number; n?: number; color?: string; opacity?: number }) {
  const r = seeded(seed);
  return (
    <g aria-hidden stroke={color} strokeOpacity={opacity} strokeWidth={0.35} strokeLinecap="round" fill="none">
      {Array.from({ length: n }, (_, i) => {
        const x = r() * w;
        const y = r() * h;
        const len = 6 + r() * 18;
        const a = (r() - 0.5) * 1.2 + (i % 2 ? 0.3 : -0.2);
        return <path key={i} d={`M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * len).toFixed(1)},${(Math.sin(a) * len).toFixed(1)}`} />;
      })}
    </g>
  );
}

/** Shared filters: speckled wear (dark pits) and pale oxidation blooms for zinc. */
function WearDefs({ id, seed }: { id: string; seed: number }) {
  return (
    <>
      <filter id={`${id}-pits`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves={2} seed={seed} />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -1.85" />
      </filter>
      <filter id={`${id}-bloom`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={3} seed={seed + 7} />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.96  2.6 0 0 0 -1.45" />
      </filter>
      <filter id={`${id}-fibre`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.25" numOctaves={3} seed={seed + 3} />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 0 0 -0.55" />
      </filter>
    </>
  );
}

/** A ball chain along a path: dark balls, then small highlights nudged up-left. */
function BallChain({ d, size = 2.3 }: { d: string; size?: number }) {
  const dash = `0.01 ${(size * 1.45).toFixed(2)}`;
  return (
    <g aria-hidden fill="none" strokeLinecap="round">
      <path d={d} stroke="#6b7175" strokeWidth={0.5} />
      <path d={d} stroke="#4c5256" strokeWidth={size} strokeDasharray={dash} />
      <path d={d} stroke="#c9ced1" strokeWidth={size * 0.45} strokeDasharray={dash} transform="translate(-0.35,-0.4)" />
    </g>
  );
}

// ---- United States: M1940 pair --------------------------------------------------

/** 2 x 1 1/8 in stainless tag: rounded corners, the locating notch in the left end, a rolled rim. */
const US_TAG =
  "M7,0 H93 A7,7 0 0 1 100,7 V49 A7,7 0 0 1 93,56 H7 A7,7 0 0 1 0,49 V41 A4.6,4.6 0 0 0 0,31.8 V7 A7,7 0 0 1 7,0 Z";

function UsTag({ id, lines, seed }: { id: string; lines: string[]; seed: string }) {
  return (
    <g>
      <g mask={`url(#${id}-hole)`}>
        <path d={US_TAG} fill={`url(#${id}-steel)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <path d={US_TAG} fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={7} />
          <path d={US_TAG} fill="none" stroke={`url(#${id}-rim)`} strokeWidth={4.6} />
          <rect width="100" height="56" filter={`url(#${id}-pits)`} opacity={0.35} />
          <Scratches seed={seed} w={100} h={56} />
          <path d="M-10,8 L110,-6 L110,10 L-10,24 Z" fill="#ffffff" opacity={0.18} />
        </g>
        {lines.map((l, i) => (
          <Stamped
            key={i}
            x={17}
            y={30.8 - ((lines.length - 1) * 8.6) / 2 + i * 8.6}
            text={l}
            size={6.7}
            relief="raised"
            face="#a2a9ad"
            anchor="start"
            spacing={0.05}
            maxWidth={78}
          />
        ))}
      </g>
      <circle cx={8.2} cy={17} r={2.9} fill="none" stroke="#5e6468" strokeWidth={0.7} />
    </g>
  );
}

function UsTags({ id, lines, seed }: { id: string; lines: string[]; seed: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 170 150" className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef0f1" />
          <stop offset="0.35" stopColor="#b9bfc3" />
          <stop offset="0.6" stopColor="#d8dcde" />
          <stop offset="1" stopColor="#8d9498" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#c6cbce" />
          <stop offset="1" stopColor="#7b8286" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={US_TAG} />
        </clipPath>
        <mask id={`${id}-hole`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="100">
          <rect x="-20" y="-20" width="140" height="100" fill="#fff" />
          <circle cx={8.2} cy={17} r={2.9} fill="#000" />
        </mask>
        <WearDefs id={id} seed={3} />
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="1.2" dy="2.4" stdDeviation="1.8" floodColor="#000" floodOpacity="0.38" />
        </filter>
      </defs>
      {/* The long chain round the neck, through the first tag; a short one carries the second. */}
      <BallChain d="M28,72 C10,40 22,6 52,-8 M28,72 C52,40 110,10 150,-8" />
      <g transform="translate(46,80) rotate(9 50 28)" filter={`url(#${id}-shadow)`}>
        <BallChain d="M8.2,17 C-4,6 -10,-4 -14,-10" size={2} />
        <UsTag id={id} lines={lines} seed={`${seed}b`} />
      </g>
      <g transform="translate(20,56) rotate(-5 50 28)" filter={`url(#${id}-shadow)`}>
        <UsTag id={id} lines={lines} seed={`${seed}a`} />
      </g>
    </svg>
  );
}

// ---- Germany: Erkennungsmarke --------------------------------------------------

function DeTag({ id, lines, seed }: { id: string; lines: string[]; seed: string }) {
  const half = lines.slice(0, Math.ceil(lines.length / 2));
  const step = 8.6;
  const top = 41 - ((half.length - 1) * step) / 2;
  const bottom = 81 - ((half.length - 1) * step) / 2;
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 150 124" className="h-auto w-full overflow-visible">
      <defs>
        <radialGradient id={`${id}-zinc`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#d9dbd5" />
          <stop offset="0.55" stopColor="#a6aaa3" />
          <stop offset="1" stopColor="#7d817b" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <ellipse cx={75} cy={61} rx={64} ry={46} />
        </clipPath>
        <mask id={`${id}-cut`} maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="124">
          <rect width="150" height="124" fill="#fff" />
          {[24, 63, 102].map((x) => (
            <rect key={x} x={x} y={59.2} width={24} height={3.6} rx={1.8} fill="#000" />
          ))}
          <circle cx={60} cy={22} r={3} fill="#000" />
          <circle cx={90} cy={22} r={3} fill="#000" />
          <circle cx={75} cy={100} r={2.6} fill="#000" />
        </mask>
        <WearDefs id={id} seed={11} />
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="1" dy="2.4" stdDeviation="2" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      {/* Cord through the two top holes. */}
      <path d="M60,22 C52,6 40,-6 30,-14 M90,22 C98,6 110,-6 120,-14" fill="none" stroke="#3d3428" strokeWidth={1.6} strokeLinecap="round" />
      <g filter={`url(#${id}-shadow)`}>
        <g mask={`url(#${id}-cut)`}>
          <ellipse cx={75} cy={61} rx={64} ry={46} fill={`url(#${id}-zinc)`} />
          <g clipPath={`url(#${id}-clip)`}>
            <rect width="150" height="124" filter={`url(#${id}-bloom)`} opacity={0.5} />
            <rect width="150" height="124" filter={`url(#${id}-pits)`} opacity={0.45} />
            <Scratches seed={seed} w={150} h={124} n={9} opacity={0.3} />
            <ellipse cx={75} cy={61} rx={62.5} ry={44.5} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={1.4} />
          </g>
          {half.map((l, i) => (
            <Stamped key={`t${i}`} x={75} y={top + i * step} text={l} size={7.4} relief="struck" face="#5f635d" />
          ))}
          {half.map((l, i) => (
            <Stamped key={`b${i}`} x={75} y={bottom + i * step} text={l} size={7.4} relief="struck" face="#5f635d" />
          ))}
        </g>
        {/* The break line: rims round the three slots. */}
        {[24, 63, 102].map((x) => (
          <rect key={x} x={x} y={59.2} width={24} height={3.6} rx={1.8} fill="none" stroke="#5c605a" strokeWidth={0.6} />
        ))}
      </g>
    </svg>
  );
}

// ---- Britain: compressed-fibre discs ---------------------------------------------

function octagon(cx: number, cy: number, r: number) {
  return Array.from({ length: 8 }, (_, k) => {
    const a = ((22.5 + k * 45) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

/** Half the width of a regular octagon (flats top, bottom and sides) at a height dy from its centre. */
function octagonHalfWidth(r: number, dy: number) {
  const inner = r * Math.cos(Math.PI / 8);
  const flat = r * Math.sin(Math.PI / 8);
  return Math.abs(dy) <= flat ? inner : inner + flat - Math.abs(dy);
}

/**
 * The lines stamped on one disc, straight and as large as the disc allows: each line gets
 * the biggest size up to `max` that fits the disc's width at its height (never below `min`;
 * past that the line is squeezed).
 */
function DiscText({ cx, cy, lines, max, min, face, halfWidth }: { cx: number; cy: number; lines: string[]; max: number; min: number; face: string; halfWidth: (dy: number) => number }) {
  const step = max * 1.28;
  return (
    <>
      {lines.map((l, i) => {
        const dy = (i - (lines.length - 1) / 2) * step;
        // The narrower of the letters' top and bottom edges sets the room.
        const room = 2 * (Math.min(halfWidth(dy - max * 0.4), halfWidth(dy + max * 0.4)) - 5);
        const size = Math.max(min, Math.min(max, room / (Math.max(l.length, 1) * 0.6)));
        return <Stamped key={i} x={cx} y={cy + dy + size * 0.35} text={l} size={size} relief="pressed" face={face} maxWidth={room} />;
      })}
    </>
  );
}

function UkDiscs({ id, lines }: { id: string; lines: string[] }) {
  // Green octagon (the one that stays with the body) and the red disc, about the same size.
  const g = { cx: 58, cy: 60, r: 46 };
  const red = { cx: 126, cy: 116, r: 38 };
  const gTop = g.cy - g.r * Math.cos(Math.PI / 8) + 5.5;
  const gBottom = g.cy + g.r * Math.cos(Math.PI / 8) - 5.5;
  const rTop = red.cy - red.r + 5.5;
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 170 160" className="h-auto w-full overflow-visible">
      <defs>
        <radialGradient id={`${id}-green`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#5d7a4f" />
          <stop offset="1" stopColor="#2f4729" />
        </radialGradient>
        <radialGradient id={`${id}-red`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#a5503a" />
          <stop offset="1" stopColor="#6a2519" />
        </radialGradient>
        <mask id={`${id}-holes`} maskUnits="userSpaceOnUse" x="0" y="0" width="170" height="160">
          <rect width="170" height="160" fill="#fff" />
          <circle cx={g.cx} cy={gTop} r={2.6} fill="#000" />
          <circle cx={g.cx} cy={gBottom} r={2.6} fill="#000" />
          <circle cx={red.cx} cy={rTop} r={2.4} fill="#000" />
        </mask>
        <clipPath id={`${id}-oct`}>
          <polygon points={octagon(g.cx, g.cy, g.r)} />
        </clipPath>
        <clipPath id={`${id}-disc`}>
          <circle cx={red.cx} cy={red.cy} r={red.r} />
        </clipPath>
        <WearDefs id={id} seed={17} />
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="1" dy="2.2" stdDeviation="1.8" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      {/* The neck cord through the green disc; a short loop from it carries the red one. */}
      <path
        d={`M${g.cx},${gTop} C${g.cx - 12},${gTop - 18} ${g.cx - 30},-6 ${g.cx - 44},-14 M${g.cx},${gTop} C${g.cx + 14},${gTop - 18} ${g.cx + 36},-6 ${g.cx + 54},-14`}
        fill="none"
        stroke="#b49a6a"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path d={`M${g.cx},${gBottom} C${g.cx + 14},${gBottom + 14} ${red.cx - 26},${rTop + 4} ${red.cx},${rTop}`} fill="none" stroke="#b49a6a" strokeWidth={1.2} strokeLinecap="round" />
      <g filter={`url(#${id}-shadow)`} mask={`url(#${id}-holes)`}>
        <polygon points={octagon(g.cx, g.cy, g.r)} fill={`url(#${id}-green)`} />
        <g clipPath={`url(#${id}-oct)`}>
          <rect x={g.cx - g.r} y={g.cy - g.r} width={g.r * 2} height={g.r * 2} filter={`url(#${id}-fibre)`} opacity={0.4} />
        </g>
        <polygon points={octagon(g.cx, g.cy, g.r - 1.5)} fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={0.8} />
        <DiscText cx={g.cx} cy={g.cy} lines={lines} max={8.6} min={5.6} face="#1d2c19" halfWidth={(dy) => octagonHalfWidth(g.r, dy)} />
        <circle cx={red.cx} cy={red.cy} r={red.r} fill={`url(#${id}-red)`} />
        <g clipPath={`url(#${id}-disc)`}>
          <rect x={red.cx - red.r} y={red.cy - red.r} width={red.r * 2} height={red.r * 2} filter={`url(#${id}-fibre)`} opacity={0.4} />
        </g>
        <circle cx={red.cx} cy={red.cy} r={red.r - 1.3} fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={0.8} />
        <DiscText
          cx={red.cx}
          cy={red.cy + 2}
          lines={lines}
          max={7.8}
          min={5.6}
          face="#3d120b"
          halfWidth={(dy) => Math.sqrt(Math.max(0, red.r * red.r - dy * dy))}
        />
      </g>
    </svg>
  );
}

// ---- Soviet Union: bakelite capsule with a paper slip ------------------------------

function SuCapsule({ id, lines }: { id: string; lines: string[] }) {
  const r = seeded(lines.join("|"));
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 170 124" className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-bake`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2724" />
          <stop offset="0.28" stopColor="#5a554e" />
          <stop offset="0.42" stopColor="#1d1b19" />
          <stop offset="1" stopColor="#080707" />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe5c8" />
          <stop offset="1" stopColor="#d9caa1" />
        </linearGradient>
        <linearGradient id={`${id}-curl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9a87c" />
          <stop offset="0.5" stopColor="#f3ead0" />
          <stop offset="1" stopColor="#c8b88c" />
        </linearGradient>
        <WearDefs id={id} seed={23} />
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="1" dy="2.2" stdDeviation="1.8" floodColor="#000" floodOpacity="0.35" />
        </filter>
        <clipPath id={`${id}-slip`}>
          <path d="M22,8 L156,4 Q160,40 154,76 L24,80 Z" />
        </clipPath>
      </defs>
      <g filter={`url(#${id}-shadow)`}>
        {/* The slip, unrolled out of the capsule mouth, still curled at its left edge. */}
        <g transform="rotate(-2.5 90 44)">
          <path d="M22,8 L156,4 Q160,40 154,76 L24,80 Z" fill={`url(#${id}-paper)`} />
          <g clipPath={`url(#${id}-slip)`}>
            <rect width="170" height="90" filter={`url(#${id}-fibre)`} opacity={0.12} />
            {lines.map((_, i) => (
              <line key={i} x1={34} x2={150} y1={21 + i * 12.5} y2={21 + i * 12.5} stroke="#8b7d5c" strokeWidth={0.35} strokeDasharray="1 1" />
            ))}
          </g>
          {lines.map((l, i) => {
            // Handwriting fonts differ a lot in width, so every line is given an exact length
            // that fits the slip: never past its right edge, whatever font the reader has.
            const x = 36 + r() * 3;
            const room = 148 - x;
            const size = Math.max(5.4, Math.min(8.2, room / (Math.max(l.length, 1) * 0.62)));
            const length = Math.min(room, l.length * size * 0.62);
            return (
              <text
                key={i}
                x={x}
                y={19 + i * 12.5}
                fontFamily={HAND}
                fontSize={size}
                textLength={length}
                lengthAdjust="spacingAndGlyphs"
                fill="#2c3a6e"
                fillOpacity={0.9}
                transform={`rotate(${(r() - 0.5) * 2.2} 36 ${19 + i * 12.5})`}
                style={{ whiteSpace: "pre" }}
              >
                {l}
              </text>
            );
          })}
          <path d="M16,10 C10,30 12,62 18,82 L28,80 C22,60 22,30 26,8 Z" fill={`url(#${id}-curl)`} />
        </g>
        {/* Capsule body, open end towards the slip, and its cap lying beside it. */}
        <g transform="rotate(-6 70 102)">
          <rect x={12} y={92} width={92} height={18} rx={8} fill={`url(#${id}-bake)`} />
          {[94, 97, 100].map((x) => (
            <line key={x} x1={x} x2={x - 1.5} y1={93} y2={109} stroke="#000" strokeOpacity={0.6} strokeWidth={0.8} />
          ))}
          <ellipse cx={104} cy={101} rx={3} ry={8.6} fill="#000" />
          <path d="M104,95 C112,88 118,84 128,80" fill="none" stroke="#d9caa1" strokeWidth={1.4} />
        </g>
        <g transform="rotate(10 140 106)">
          <rect x={124} y={96} width={30} height={19} rx={7} fill={`url(#${id}-bake)`} />
          {Array.from({ length: 9 }, (_, k) => (
            <line key={k} x1={128 + k * 2.8} x2={128 + k * 2.8} y1={97.5} y2={113.5} stroke="#000" strokeOpacity={0.55} strokeWidth={0.7} />
          ))}
        </g>
      </g>
    </svg>
  );
}

// ---- Japan: brass tag -------------------------------------------------------------

function JpTag({ id, lines, seed }: { id: string; lines: string[]; seed: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 140 104" className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d58e" />
          <stop offset="0.4" stopColor="#c39b47" />
          <stop offset="0.7" stopColor="#dcb867" />
          <stop offset="1" stopColor="#8a6528" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={12} y={30} width={116} height={58} rx={29} />
        </clipPath>
        <mask id={`${id}-slots`} maskUnits="userSpaceOnUse" x="0" y="0" width="140" height="104">
          <rect width="140" height="104" fill="#fff" />
          <rect x={22} y={52} width={4} height={14} rx={2} fill="#000" />
          <rect x={114} y={52} width={4} height={14} rx={2} fill="#000" />
        </mask>
        <WearDefs id={id} seed={29} />
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="1" dy="2.2" stdDeviation="1.8" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      <path d="M24,59 C18,30 22,10 40,-8 M116,59 C122,30 118,10 100,-8" fill="none" stroke="#3b3024" strokeWidth={1.5} strokeLinecap="round" />
      <g filter={`url(#${id}-shadow)`} transform="rotate(-3 70 59)">
        <g mask={`url(#${id}-slots)`}>
          <rect x={12} y={30} width={116} height={58} rx={29} fill={`url(#${id}-brass)`} />
          <g clipPath={`url(#${id}-clip)`}>
            <rect width="140" height="104" fill="#2f4a2a" filter={`url(#${id}-bloom)`} opacity={0.18} />
            <rect width="140" height="104" filter={`url(#${id}-pits)`} opacity={0.4} />
            <Scratches seed={seed} w={140} h={104} n={8} opacity={0.4} />
            <rect x={13.5} y={31.5} width={113} height={55} rx={27.5} fill="none" stroke="#5a3f14" strokeOpacity={0.35} strokeWidth={1.2} />
          </g>
          {lines.map((l, i) => (
            <Stamped key={i} x={70} y={58 - ((lines.length - 1) * 11) / 2 + i * 11 + 3} text={l} size={9} relief="struck" face="#7a5a22" spacing={0.6} />
          ))}
        </g>
      </g>
    </svg>
  );
}

// ---- France and Italy: split ovals ---------------------------------------------------

function SplitOval({
  id,
  lines,
  seed,
  rx,
  ry,
  metal,
  face,
  size,
  step,
  perforation
}: {
  id: string;
  lines: string[];
  seed: string;
  rx: number;
  ry: number;
  metal: [string, string, string];
  face: string;
  size: number;
  step: number;
  perforation: "dots" | "score";
}) {
  const w = rx * 2 + 24;
  const h = ry * 2 + 40;
  const cx = w / 2;
  const cy = ry + 26;
  const block = (mid: number) => lines.map((l, i) => <Stamped key={`${mid}-${i}`} x={cx} y={mid - ((lines.length - 1) * step) / 2 + i * step + size * 0.35} text={l} size={size} relief="struck" face={face} />);
  const dots = Array.from({ length: 11 }, (_, k) => cx - rx * 0.78 + (k * rx * 1.56) / 10);
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${w} ${h}`} className="h-auto w-full overflow-visible">
      <defs>
        <radialGradient id={`${id}-metal`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={metal[0]} />
          <stop offset="0.55" stopColor={metal[1]} />
          <stop offset="1" stopColor={metal[2]} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
        <mask id={`${id}-cut`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
          <rect width={w} height={h} fill="#fff" />
          <circle cx={cx} cy={cy - ry + 6.5} r={2.6} fill="#000" />
          <circle cx={cx} cy={cy + ry - 6.5} r={2.6} fill="#000" />
          {perforation === "dots" && dots.map((x) => <circle key={x} cx={x} cy={cy} r={1.25} fill="#000" />)}
          {perforation === "score" && (
            <>
              <path d={`M${cx - rx - 1},${cy - 3.2} l5.5,3.2 l-5.5,3.2 Z`} fill="#000" />
              <path d={`M${cx + rx + 1},${cy - 3.2} l-5.5,3.2 l5.5,3.2 Z`} fill="#000" />
            </>
          )}
        </mask>
        <WearDefs id={id} seed={perforation === "dots" ? 31 : 37} />
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="1" dy="2.2" stdDeviation="1.8" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      <path
        d={`M${cx},${cy - ry + 6.5} C${cx - 14},${cy - ry - 12} ${cx - 30},${cy - ry - 22} ${cx - 44},${-14} M${cx},${cy - ry + 6.5} C${cx + 14},${cy - ry - 12} ${cx + 30},${cy - ry - 22} ${cx + 44},${-14}`}
        fill="none"
        stroke="#3a3229"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <g filter={`url(#${id}-shadow)`} transform={`rotate(${perforation === "dots" ? -4 : 3} ${cx} ${cy})`}>
        <g mask={`url(#${id}-cut)`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-metal)`} />
          <g clipPath={`url(#${id}-clip)`}>
            {perforation === "dots" && <rect width={w} height={h} filter={`url(#${id}-bloom)`} opacity={0.45} />}
            <rect width={w} height={h} filter={`url(#${id}-pits)`} opacity={0.4} />
            <Scratches seed={seed} w={w} h={h} n={8} opacity={0.3} />
            <ellipse cx={cx} cy={cy} rx={rx - 1.4} ry={ry - 1.4} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={1.3} />
            {perforation === "score" && (
              <>
                <line x1={cx - rx} x2={cx + rx} y1={cy - 0.4} y2={cy - 0.4} stroke="#000" strokeOpacity={0.45} strokeWidth={0.7} />
                <line x1={cx - rx} x2={cx + rx} y1={cy + 0.5} y2={cy + 0.5} stroke="#fff" strokeOpacity={0.5} strokeWidth={0.6} />
              </>
            )}
          </g>
          {block(cy - ry / 2)}
          {block(cy + ry / 2)}
        </g>
        {perforation === "dots" &&
          dots.map((x) => <circle key={x} cx={x} cy={cy} r={1.25} fill="none" stroke="#50544e" strokeWidth={0.55} />)}
        {perforation === "dots" && (
          <line x1={cx - rx} x2={cx + rx} y1={cy} y2={cy} stroke="#000" strokeOpacity={0.22} strokeWidth={0.5} strokeDasharray="1.6 1.6" />
        )}
      </g>
    </svg>
  );
}

// ---- The set ------------------------------------------------------------------------

/** Read out what is stamped. German halves are identical, so they're read once. */
export function tagLabel(style: TagStyle, lines: string[]): string {
  const shown = style === "de" ? lines.slice(0, Math.ceil(lines.length / 2)) : lines;
  const how = style === "su" ? "written on the slip" : style === "de" || style === "fr" || style === "it" ? "stamped on both halves" : "stamped";
  return `${TAG_NAMES[style]}, ${how}: ${shown.join(", ")}`;
}

/**
 * A member's identity tags in their nation's style. `uid` keeps SVG ids unique when several
 * sets share a page (pass something stable, such as the member id).
 */
export function DogTags({ style, lines, uid = "tags", className }: { style: TagStyle; lines: string[]; uid?: string; className?: string }) {
  const id = `dt-${style}-${uid}`.replace(/[^a-zA-Z0-9-]/g, "");
  const seed = `${uid}-${style}`;
  let art: ReactNode;
  switch (style) {
    case "us":
      art = <UsTags id={id} lines={lines} seed={seed} />;
      break;
    case "de":
      art = <DeTag id={id} lines={lines} seed={seed} />;
      break;
    case "uk":
      art = <UkDiscs id={id} lines={lines} />;
      break;
    case "su":
      art = <SuCapsule id={id} lines={lines} />;
      break;
    case "jp":
      art = <JpTag id={id} lines={lines} seed={seed} />;
      break;
    case "fr":
      art = (
        <SplitOval
          id={id}
          lines={lines}
          seed={seed}
          rx={60}
          ry={50}
          metal={["#d5d7d0", "#a3a79f", "#7b7f78"]}
          face="#5c605a"
          size={6.2}
          step={7.4}
          perforation="dots"
        />
      );
      break;
    case "it":
      art = (
        <SplitOval
          id={id}
          lines={lines}
          seed={seed}
          rx={46}
          ry={62}
          metal={["#eceae4", "#bdbab2", "#8f8c85"]}
          face="#66635c"
          size={5.9}
          step={7.2}
          perforation="score"
        />
      );
      break;
  }
  return (
    <figure role="img" aria-label={tagLabel(style, lines)} className={["dog-tags select-none", className].filter(Boolean).join(" ")}>
      {art}
    </figure>
  );
}
