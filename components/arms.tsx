/**
 * Period hardware drawn for the site: generic WWII-era small arms, ammunition,
 * dog tags, and battle damage (bullet holes, dried blood). All original vector
 * shapes, generated deterministically so server and client markup match.
 */
import type { CSSProperties } from "react";

type Art = { className?: string; style?: CSSProperties };

const BRASS = "#c9a14a";
const BRASS_DARK = "#9b7a2f";
const COPPER = "#b5653d";

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Smooth closed path through irregular points around (cx, cy). */
function blob(cx: number, cy: number, r: number, wobble: number, rand: () => number, n = 16) {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rand() - 0.5) * 2 * wobble;
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

/* ---------------------------------------------------------------- weapons */

/** Wavy grain lines running along a piece of walnut, from a seed. */
function grainLines(seed: number, x0: number, x1: number, y0: number, y1: number, n: number) {
  const rand = rng(seed);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * (i + rand() * 0.8)) / n;
    let d = `M${x0},${y.toFixed(1)}`;
    const steps = 6;
    for (let k = 1; k <= steps; k++) {
      const x = x0 + ((x1 - x0) * k) / steps;
      const yy = y + Math.sin(k * 1.3 + i * 0.9 + rand() * 2) * (1.2 + rand() * 1.6);
      d += ` S${(x - (x1 - x0) / steps / 2).toFixed(1)},${(yy + (rand() - 0.5) * 2).toFixed(1)} ${x.toFixed(1)},${yy.toFixed(1)}`;
    }
    out.push(d);
  }
  return out.join(" ");
}

/**
 * The M1 Garand, muzzle to the right, in the familiar side view: the long
 * walnut stock with its semi-pistol grip and steel buttplate; the receiver
 * sitting low in the wood with the aperture rear sight and windage knob and
 * the top round of a loaded en-bloc clip; the operating rod with its handle,
 * running along the rear handguard to a point; the small trigger guard under
 * the wrist; the lower band and its sling swivel; the front handguard; and the
 * gas cylinder with bayonet lug, lock screw and the front sight between its
 * ears. `mono` draws a one-colour silhouette for watermarks.
 */
export function Rifle({ className, style, mono = false }: Art & { mono?: boolean }) {
  const c = (v: string) => (mono ? "currentColor" : v);
  const WOOD = c("url(#garand-wood)");
  const WOOD_HG = c("url(#garand-wood-hg)");
  const STEEL = c("url(#garand-steel)");
  const BLACK = c("#1c1e1d");
  const EDGE = mono ? "none" : "#1a0f07";
  const HI = mono ? "none" : "#7d8481";
  const o = { stroke: EDGE, strokeWidth: 2, strokeLinejoin: "round" as const };
  const STOCK =
    "M118,942 L446,938 Q466,938 476,946 Q492,958 520,944 L560,922 Q570,913 586,912 L850,910 L1288,902 L1288,928 L862,990 L848,996 L726,994 L600,991 Q562,989 546,997 Q526,1010 514,1034 Q507,1047 495,1045 L168,1146 Q142,1152 130,1141 L116,962 Q113,946 118,942 Z";
  const HANDGUARD = "M850,880 L956,876 L960,866 L990,862 L1288,857 L1288,903 L850,911 Z";
  const FRONT = "M1300,857 L1580,862 L1580,914 L1300,927 Z";
  return (
    <svg viewBox="100 815 1740 345" className={className} style={style} aria-hidden focusable="false">
      {!mono && (
        <defs>
          <linearGradient id="garand-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#87512a" />
            <stop offset="0.5" stopColor="#6f3e1c" />
            <stop offset="1" stopColor="#552c12" />
          </linearGradient>
          <linearGradient id="garand-wood-hg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8c5530" />
            <stop offset="1" stopColor="#64361a" />
          </linearGradient>
          <linearGradient id="garand-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a4f4d" />
            <stop offset="0.35" stopColor="#262928" />
            <stop offset="1" stopColor="#151716" />
          </linearGradient>
          <linearGradient id="garand-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2d68e" />
            <stop offset="0.5" stopColor="#c9a14a" />
            <stop offset="1" stopColor="#8f6c26" />
          </linearGradient>
          <clipPath id="garand-stock-clip">
            <path d={STOCK} />
          </clipPath>
          <clipPath id="garand-hg-clip">
            <path d={HANDGUARD} />
            <path d={FRONT} />
          </clipPath>
        </defs>
      )}

      {/* barrel and gas cylinder, with the lock screw and muzzle */}
      <path d="M1576,864 L1782,866 L1788,870 L1788,894 L1782,898 L1576,900 Z" fill={STEEL} {...o} />
      <path d="M1582,881 L1780,882" stroke={c("#4c5250")} strokeWidth="2.4" />
      <path d="M1584,870 L1778,871" stroke={HI} strokeWidth="1.6" opacity="0.7" />
      <path d="M1788,868 L1818,870 Q1827,872 1827,878 Q1827,885 1818,887 L1788,889 Z" fill={STEEL} {...o} />
      <path d="M1800,869 L1800,888" stroke={BLACK} strokeWidth="1.6" />
      {/* bayonet lug */}
      <path d="M1646,898 L1678,898 L1675,911 L1650,911 Z" fill={STEEL} {...o} />
      {/* front sight: base, ears and blade */}
      <path d="M1728,866 L1734,846 L1780,846 L1784,866 Z" fill={STEEL} {...o} />
      <path d="M1734,847 L1737,829 L1746,829 L1748,847 Z M1766,847 L1768,829 L1777,829 L1780,847 Z" fill={STEEL} {...o} />
      <path d="M1753,847 L1754.5,826 L1758.5,826 L1760,847 Z" fill={BLACK} {...o} />

      {/* front handguard */}
      <path d={FRONT} fill={WOOD_HG} {...o} />

      {/* stock */}
      <path d={STOCK} fill={WOOD} {...o} />
      {!mono && (
        <g clipPath="url(#garand-stock-clip)">
          <path d={grainLines(11, 110, 560, 950, 1140, 14)} fill="none" stroke="#2e1406" strokeWidth="1.3" opacity="0.18" />
          <path d={grainLines(23, 560, 1290, 912, 990, 6)} fill="none" stroke="#2e1406" strokeWidth="1.3" opacity="0.16" />
          <path d="M126,951 L444,947 Q462,947 472,954" fill="none" stroke="#b47a48" strokeWidth="5" opacity="0.35" strokeLinecap="round" />
          <path d="M172,1138 L494,1038" stroke="#2a1306" strokeWidth="10" opacity="0.22" />
          <path d="M870,984 L1284,922" stroke="#2a1306" strokeWidth="6" opacity="0.2" />
        </g>
      )}

      {/* rear handguard, and its clip at the front of the receiver */}
      <path d={HANDGUARD} fill={WOOD_HG} {...o} />
      {!mono && (
        <g clipPath="url(#garand-hg-clip)">
          <path d={grainLines(37, 850, 1580, 860, 925, 5)} fill="none" stroke="#2e1406" strokeWidth="1.2" opacity="0.16" />
          <path d="M992,867 L1284,862 M1304,862 L1576,866" stroke="#b47a48" strokeWidth="3" opacity="0.35" />
        </g>
      )}
      <path d="M956,876 L960,866 L966,866 L962,878 Z" fill={BLACK} />

      {/* receiver: heel, clip well with the top round, rear sight and windage knob */}
      <path d="M578,912 L590,890 Q594,884 604,884 L852,880 L852,911 Z" fill={STEEL} {...o} />
      <path d="M598,888 L848,884" stroke={HI} strokeWidth="1.8" opacity="0.8" />
      <path d="M712,878 L774,878 L780,880 L780,885 L712,885 Z" fill={c("url(#garand-brass)")} {...o} strokeWidth="1.2" />
      <path d="M780,879.5 L792,880.5 Q798,882 792,884 L780,885 Z" fill={c("#b5653d")} stroke={EDGE} strokeWidth="1.2" />
      <path d="M646,884 L651,858 Q653,847 664,846 L682,846 Q692,847 694,858 L698,884 Z" fill={STEEL} {...o} />
      <path d="M654,846 L655,836 L661,836 L662,846 Z M684,846 L685,836 L691,836 L692,846 Z" fill={STEEL} {...o} />
      <circle cx="672" cy="842" r="3" fill={c("#c9cecb")} />
      <circle cx="668" cy="866" r="10" fill={STEEL} {...o} />
      <circle cx="668" cy="866" r="4" fill={c("#565c59")} />

      {/* operating rod and its handle, along the side of the rear handguard */}
      <path d="M850,886 L1100,888 L1120,895 L1100,903 L850,906 Z" fill={STEEL} {...o} />
      <path d="M852,889 L1100,891" stroke={HI} strokeWidth="1.6" opacity="0.7" />
      <path d="M788,878 L846,876 Q854,876 856,884 L858,904 L792,906 Z" fill={STEEL} {...o} />
      <path d="M792,882 L848,880" stroke={HI} strokeWidth="1.6" opacity="0.7" />

      {/* trigger housing, trigger guard, trigger and safety */}
      <path d="M726,988 L848,988 L848,998 L726,998 Z" fill={BLACK} {...o} strokeWidth="1.4" />
      <path d="M606,994 Q600,1020 620,1027 L648,1027 Q665,1025 665,1003 L665,994" fill="none" stroke={EDGE === "none" ? "currentColor" : EDGE} strokeWidth="8" strokeLinecap="round" />
      <path d="M606,994 Q600,1020 620,1027 L648,1027 Q665,1025 665,1003 L665,994" fill="none" stroke={BLACK} strokeWidth="5" strokeLinecap="round" />
      <path d="M638,994 Q640,1006 630,1016" fill="none" stroke={BLACK} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M664,989 L676,989 L676,1003 L668,1003 Z" fill={STEEL} {...o} strokeWidth="1.4" />

      {/* lower band with the front sling swivel */}
      <path d="M1283,853 L1301,853 L1301,930 L1283,932 Z" fill={STEEL} {...o} />
      <path d="M1286,856 L1286,928" stroke={HI} strokeWidth="1.8" opacity="0.6" />
      <path d="M1287,932 L1285,948 Q1285,954 1291,954 L1297,948 L1297,931" fill="none" stroke={BLACK} strokeWidth="3.5" strokeLinejoin="round" />

      {/* steel buttplate */}
      <path d="M112,944 L120,942 L132,1142 L124,1146 Q108,1050 112,944 Z" fill={BLACK} {...o} strokeWidth="1.4" />
    </svg>
  );
}

/** Submachine gun silhouette (stick magazine, folding wire stock). Uses currentColor. */
export function Smg({ className, style }: Art) {
  return (
    <svg viewBox="0 0 380 130" className={className} style={style} fill="currentColor" aria-hidden focusable="false">
      <path d="M62,36 L8,44 L6,72 L62,56" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />
      <rect x="58" y="28" width="210" height="28" rx="7" />
      <path d="M266,32 h74 a4,4 0 0 1 4,4 v12 a4,4 0 0 1 -4,4 h-74 z" />
      <rect x="342" y="37" width="30" height="8" rx="2" />
      <path d="M352,37 l4,-8 h5 v8 z" />
      <path d="M180,52 l18,0 l10,72 l-16,2 z" />
      <path d="M112,54 L140,54 L132,104 Q130,110 124,110 L108,110 Q104,110 105,104 Z" />
      <path d="M140,56 Q146,76 166,74 L170,54" fill="none" stroke="currentColor" strokeWidth="4" />
      <rect x="220" y="20" width="18" height="10" rx="2" />
    </svg>
  );
}

/** Service pistol silhouette. Uses currentColor. */
export function Pistol({ className, style }: Art) {
  return (
    <svg viewBox="0 0 170 120" className={className} style={style} fill="currentColor" aria-hidden focusable="false">
      <path d="M10,14 Q10,8 16,8 L160,8 Q164,8 164,12 L164,34 L10,34 Z" />
      <path d="M12,34 L74,34 L62,108 Q60,114 54,114 L26,114 Q20,114 20,108 L28,52 Q20,46 12,40 Z" />
      <path d="M74,34 Q80,60 104,54 L108,34" fill="none" stroke="currentColor" strokeWidth="5" />
      <path d="M150,4 h6 v5 h-6 z" />
    </svg>
  );
}

/** Stick grenade silhouette. Uses currentColor. */
export function StickGrenade({ className, style }: Art) {
  return (
    <svg viewBox="0 0 200 60" className={className} style={style} fill="currentColor" aria-hidden focusable="false">
      <rect x="0" y="24" width="128" height="12" rx="3" />
      <rect x="124" y="8" width="70" height="44" rx="9" />
      <rect x="0" y="26" width="10" height="8" rx="2" opacity="0.6" />
    </svg>
  );
}

const RifleSilhouette = (p: Art) => <Rifle {...p} mono />;

/** One-colour weapon silhouettes, for watermarks. */
export const WEAPONS = [RifleSilhouette, Smg, Pistol] as const;

/* ------------------------------------------------------------- ammunition */

/** A single rifle cartridge, standing upright. */
export function Cartridge({ className, style, spent = false }: Art & { spent?: boolean }) {
  return (
    <svg viewBox="0 0 14 64" className={className} style={style} aria-hidden focusable="false">
      {!spent && <path d="M3.2,13 C3.2,6 6,1.2 7,0 C8,1.2 10.8,6 10.8,13 Z" fill={COPPER} />}
      <path d="M1.5,61 L1.5,25 L3.4,18.5 L3.4,12 L10.6,12 L10.6,18.5 L12.5,25 L12.5,61 Z" fill={BRASS} />
      <path d="M3,59 L3,26 L4.6,19.5 L4.6,13" fill="none" stroke="#f1d58c" strokeWidth="1.2" opacity="0.8" />
      <rect x="0.5" y="59" width="13" height="5" rx="1" fill={BRASS_DARK} />
      {spent && <rect x="3.4" y="11" width="7.2" height="2" fill={BRASS_DARK} />}
    </svg>
  );
}

/* ---------------------------------------------------------------- damage */

/** Shape data for a bullet hole; shared by the server art and the client effects. */
export function holeShape(seed: number, size = 60) {
  const rand = rng(seed);
  const c = size / 2;
  const hole = blob(c, c, size * 0.085, 0.35, rand, 10);
  const tear = blob(c, c, size * 0.15, 0.4, rand, 12);
  const cracks: string[] = [];
  const n = 5 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.6;
    const len = size * (0.22 + rand() * 0.24);
    const mid = 0.45 + rand() * 0.2;
    const bend = (rand() - 0.5) * 0.5;
    const x1 = c + Math.cos(a) * size * 0.12;
    const y1 = c + Math.sin(a) * size * 0.12;
    const xm = c + Math.cos(a + bend) * len * mid;
    const ym = c + Math.sin(a + bend) * len * mid;
    const x2 = c + Math.cos(a + bend * 0.4) * len;
    const y2 = c + Math.sin(a + bend * 0.4) * len;
    cracks.push(`M${x1.toFixed(1)},${y1.toFixed(1)} L${xm.toFixed(1)},${ym.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`);
  }
  return { size, c, hole, tear, cracks };
}

/** A bullet hole punched through paper or plate. */
export function BulletHole({ seed = 1, className, style }: Art & { seed?: number }) {
  const { size, c, hole, tear, cracks } = holeShape(seed);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} style={style} aria-hidden focusable="false">
      <circle cx={c} cy={c} r={size * 0.34} fill="#1b1611" opacity="0.1" />
      <circle cx={c} cy={c} r={size * 0.22} fill="#1b1611" opacity="0.16" />
      <path d={cracks.join(" ")} stroke="#1b1611" strokeWidth="0.9" fill="none" opacity="0.55" />
      <path d={tear} fill="#3a2f25" opacity="0.85" />
      <path d={hole} fill="#0a0806" />
    </svg>
  );
}

/** Dried blood spatter: a main stain, flung droplets, and a few streaks. */
export function BloodSpatter({ seed = 3, className, style, color = "#560c08" }: Art & { seed?: number; color?: string }) {
  const rand = rng(seed);
  const main = blob(100, 100, 30, 0.38, rand, 18);
  const inner = blob(100, 100, 20, 0.3, rand, 14);
  const drops: { cx: number; cy: number; rx: number; ry: number; rot: number }[] = [];
  for (let i = 0; i < 34; i++) {
    const a = rand() * Math.PI * 2;
    const dist = 36 + Math.pow(rand(), 1.4) * 62;
    const r = Math.max(0.9, (1 - (dist - 36) / 70) * (1.2 + rand() * 4.5));
    drops.push({
      cx: 100 + Math.cos(a) * dist,
      cy: 100 + Math.sin(a) * dist,
      rx: r * (1 + rand() * 1.6),
      ry: r,
      rot: (a * 180) / Math.PI
    });
  }
  const streaks: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = rand() * Math.PI * 2;
    const w = 2 + rand() * 4;
    const len = 44 + rand() * 40;
    const px = Math.cos(a + Math.PI / 2) * w;
    const py = Math.sin(a + Math.PI / 2) * w;
    const bx = 100 + Math.cos(a) * 22;
    const by = 100 + Math.sin(a) * 22;
    const tx = 100 + Math.cos(a) * len;
    const ty = 100 + Math.sin(a) * len;
    streaks.push(`M${(bx + px).toFixed(1)},${(by + py).toFixed(1)} Q${(tx + px * 0.3).toFixed(1)},${(ty + py * 0.3).toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} Q${(tx - px * 0.3).toFixed(1)},${(ty - py * 0.3).toFixed(1)} ${(bx - px).toFixed(1)},${(by - py).toFixed(1)}Z`);
  }
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden focusable="false">
      <g fill={color}>
        <path d={main} opacity="0.82" />
        <path d={inner} opacity="0.35" fill="#2a0604" />
        <path d={streaks.join(" ")} opacity="0.8" />
        {drops.map((d, i) => (
          <ellipse
            key={i}
            cx={d.cx.toFixed(1)}
            cy={d.cy.toFixed(1)}
            rx={d.rx.toFixed(1)}
            ry={d.ry.toFixed(1)}
            transform={`rotate(${d.rot.toFixed(0)} ${d.cx.toFixed(1)} ${d.cy.toFixed(1)})`}
            opacity={(0.6 + (i % 4) * 0.1).toFixed(1)}
          />
        ))}
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- kit */

/** Stamped steel identity tag on a bead chain. Swings when hovered. */
export function DogTag({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <div aria-hidden className={["dog-tag relative w-44", className].filter(Boolean).join(" ")}>
      <svg viewBox="0 0 176 40" className="absolute -top-8 left-0 h-10 w-full" aria-hidden focusable="false">
        <path d="M20,40 Q88,-18 156,40" fill="none" stroke="#8b9094" strokeWidth="2.2" strokeDasharray="0.1 4.2" strokeLinecap="round" />
      </svg>
      <div className="dog-tag-plate relative rounded-[22px_10px_10px_22px] border border-[#6f767b] bg-[linear-gradient(160deg,#d9dcdc,#9da3a6_55%,#c4c8c9)] px-5 py-3 font-record text-[0.78rem] font-bold leading-snug text-[#3b4044] shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_6px_14px_-6px_rgb(0_0_0/0.5)] [text-shadow:0_1px_0_rgb(255_255_255/0.55)]">
        <span className="absolute left-2.5 top-1/2 size-2.5 -translate-y-1/2 rounded-full border border-[#6f767b] bg-[#7d8488]" />
        {lines.map((l, i) => (
          <span key={i} className="block truncate pl-3">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Glowing embers rising through a dark scene. */
export function Embers({ count = 18, seed = 5, className }: { count?: number; seed?: number; className?: string }) {
  const rand = rng(seed);
  return (
    <div aria-hidden className={["pointer-events-none absolute inset-0 overflow-hidden", className].filter(Boolean).join(" ")}>
      {Array.from({ length: count }, (_, i) => {
        const dur = 7 + rand() * 7;
        const s = {
          left: `${(rand() * 100).toFixed(1)}%`,
          "--ember-size": `${(1.5 + rand() * 2.5).toFixed(1)}px`,
          "--ember-drift": `${((rand() - 0.5) * 120).toFixed(0)}px`,
          animationDuration: `${dur.toFixed(1)}s`,
          animationDelay: `${(-rand() * dur).toFixed(1)}s`
        } as CSSProperties;
        return <span key={i} className="ember" style={s} />;
      })}
    </div>
  );
}

/** Slow drifting battlefield smoke for dark scenes. */
export function Smoke({ className }: { className?: string }) {
  return (
    <div aria-hidden className={["pointer-events-none absolute inset-0 overflow-hidden", className].filter(Boolean).join(" ")}>
      <span className="smoke smoke-a" />
      <span className="smoke smoke-b" />
      <span className="smoke smoke-c" />
    </div>
  );
}
