/**
 * Top-down drawings of Second World War hardware for the campaign maps, as SVG
 * strings (the battle simulation builds its DOM by hand). Everything points
 * nose-right (+x). Vehicles and guns share one scale and aircraft another, so
 * a King Tiger dwarfs a Ha-Go just as it did. Each drawing is built from the
 * real dimensions in the tables below, and gets its own ids for its clip paths
 * and gradients so any number can share a page.
 */

const S = 7; // px per metre: armour, guns
const P = 3.3; // px per metre: aircraft
const OUT = "#15160f";
const TRACK = "#25261f";
const STEEL = "#2b2c26";

let uid = 0;
const nextId = () => `wa${(uid++).toString(36)}`;
const n2 = (v: number) => Math.round(v * 100) / 100;

/** Template tag that rounds every number it interpolates. */
function s(strings: TemplateStringsArray, ...vals: unknown[]) {
  let o = strings[0];
  vals.forEach((v, i) => {
    o += (typeof v === "number" ? n2(v) : String(v)) + strings[i + 1];
  });
  return o;
}

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Lighten (k > 0) or darken (k < 0) a #rrggbb colour. */
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)));
  return `#${((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
}

type Pt = [number, number];
/** Smooth closed curve through the midpoints of a polygon. */
function smooth(p: Pt[]) {
  const k = p.length;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = ([x, y]: Pt) => `${n2(x)},${n2(y)}`;
  let d = `M${f(mid(p[k - 1], p[0]))}`;
  for (let i = 0; i < k; i++) d += `Q${f(p[i])} ${f(mid(p[i], p[(i + 1) % k]))}`;
  return d + "Z";
}
function blob(cx: number, cy: number, rx: number, ry: number, r: () => number, k = 7) {
  const p: Pt[] = [];
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + r() * 0.5;
    const w = 0.6 + r() * 0.6;
    p.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
  }
  return smooth(p);
}

function star(cx: number, cy: number, r: number, fill: string, rot = 0, extra = "") {
  const p: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 + rot;
    const rr = i % 2 ? r * 0.38 : r;
    p.push(`${n2(cx + Math.cos(a) * rr)},${n2(cy + Math.sin(a) * rr)}`);
  }
  return `<polygon points="${p.join(" ")}" fill="${fill}"${extra}/>`;
}
/** Balkenkreuz, the 1944 outline form: black cross edged in white. */
function balkenkreuz(cx: number, cy: number, r: number) {
  const arm = (rr: number, w: number) =>
    s`M${-rr},${-w}H${-w}V${-rr}H${w}V${-w}H${rr}V${w}H${w}V${rr}H${-w}V${w}H${-rr}Z`;
  return s`<g transform="translate(${cx} ${cy})"><path d="${arm(r, r * 0.42)}" fill="#f1f0ea"/><path d="${arm(r * 0.8, r * 0.2)}" fill="#151515"/></g>`;
}

/* ============================================================== paint */

type Paint = { base: string; spots?: { color: string; n: number; size: number }[]; crew: string };

const PAINT = {
  od: { base: "#4d5428", crew: "#4f5332" },
  ukod: { base: "#5a5b3b", crew: "#5a5838" },
  ambush: { base: "#b4a26a", spots: [{ color: "#566238", n: 6, size: 0.32 }, { color: "#6d4532", n: 5, size: 0.26 }], crew: "#5d6152" },
  dak: { base: "#a88f5e", spots: [{ color: "#7b7c62", n: 4, size: 0.26 }], crew: "#9a8a62" },
  ukdesert: { base: "#cbbb8c", spots: [{ color: "#6d6048", n: 4, size: 0.3 }], crew: "#a08e62" },
  italy: { base: "#c2ab72", spots: [{ color: "#7b7346", n: 6, size: 0.17 }], crew: "#8a7c52" },
  soviet: { base: "#4f5b30", spots: [{ color: "#434d29", n: 3, size: 0.3 }], crew: "#5b6238" },
  usmc: { base: "#55582f", spots: [{ color: "#8a7a4f", n: 5, size: 0.24 }], crew: "#4f5332" },
  japan: { base: "#7d6a42", spots: [{ color: "#4c5832", n: 5, size: 0.3 }, { color: "#b49a63", n: 4, size: 0.18 }], crew: "#6f6440" },
  grey: { base: "#6b6f68", spots: [{ color: "#a08f5f", n: 4, size: 0.22 }], crew: "#5d6152" }
} satisfies Record<string, Paint>;
type PaintName = keyof typeof PAINT;

/** Field whitewash over the factory colour, worn through in patches. */
function winterOf(p: Paint): Paint {
  return { base: "#dcdcd3", spots: [{ color: p.base, n: 7, size: 0.2 }], crew: p.crew };
}
const DESERT: Partial<Record<PaintName, PaintName>> = { od: "ukdesert", ukod: "ukdesert", ambush: "dak", grey: "dak" };

function spots(p: Paint, x0: number, x1: number, y0: number, y1: number, scale: number, r: () => number) {
  let o = "";
  for (const sp of p.spots ?? [])
    for (let i = 0; i < sp.n; i++) {
      const rad = sp.size * scale * (0.7 + r() * 0.6);
      o += `<path d="${blob(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), rad * (1.1 + r() * 0.7), rad, r)}" fill="${sp.color}"/>`;
    }
  return o;
}

/* ============================================================== armour */

export type VehicleModel =
  | "sherman"
  | "firefly"
  | "sherman76"
  | "shermanusmc"
  | "panzer4"
  | "panzer4f2"
  | "panzer3"
  | "tiger"
  | "kingtiger"
  | "panther"
  | "stug3"
  | "crusader"
  | "grant"
  | "valentine"
  | "m13"
  | "t34"
  | "kv1"
  | "su152"
  | "t70"
  | "m18"
  | "m36"
  | "chiha"
  | "hago";
/** @deprecated use VehicleModel */
export type TankModel = VehicleModel;

type TurretShape = "cast" | "cast76" | "box" | "hex" | "wedge" | "horseshoe" | "open";
type Turret = {
  at: number; // ring centre, fraction of hull length forward of centre
  y?: number; // metres off the centreline (+ = right)
  l: number;
  w: number;
  shape: TurretShape;
  gun: number; // barrel length beyond the mantlet, metres
  cal: number; // drawn barrel thickness, px
  brake?: 0 | 1 | 2;
  mantlet?: number; // fraction of turret half-width
  cupola?: -1 | 0 | 1; // which side the commander's cupola sits on
  twin?: boolean; // T-34 1943 "Mickey Mouse" hatches
  mg?: boolean;
  skirt?: boolean;
  bustle?: boolean;
};
type Extra = "spares" | "stowage" | "tools" | "planks" | "sand" | "log" | "drums" | "jerry" | "exhaust";
type Vehicle = {
  name: string;
  hp: number;
  damage: number;
  accuracy: number;
  range: number;
  speed: number;
  /** Hull-mounted gun: the whole vehicle turns to aim. */
  fixed?: boolean;
  L: number;
  W: number;
  track: number; // track width, m
  vis: number; // fraction of the track showing outside the upper hull
  nose: "round" | "chamfer" | "square";
  glacis: number;
  deck: number;
  turret?: Turret;
  casemate?: { at: number; l: number; w: number; gun: number; cal: number; brake?: 0 | 1 | 2; y?: number };
  sponson?: { at: number; gun: number; cal: number };
  skirts?: boolean;
  paint: PaintName;
  mark?: "star" | "cross" | "flash" | "triangle" | "band";
  extras?: Extra[];
};

const VEHICLES: Record<VehicleModel, Vehicle> = {
  sherman: {
    name: "M4 Sherman", hp: 100, damage: 30, accuracy: 0.62, range: 0.19, speed: 0.024,
    L: 5.9, W: 2.62, track: 0.42, vis: 0.35, nose: "round", glacis: 0.22, deck: 0.3,
    turret: { at: 0.05, l: 2.3, w: 1.95, shape: "cast", gun: 2.7, cal: 2.5, mantlet: 0.62, cupola: 1, mg: true },
    paint: "od", mark: "star", extras: ["stowage", "tools"]
  },
  firefly: {
    name: "Sherman Firefly", hp: 100, damage: 50, accuracy: 0.68, range: 0.22, speed: 0.022,
    L: 5.9, W: 2.62, track: 0.42, vis: 0.35, nose: "round", glacis: 0.22, deck: 0.3,
    turret: { at: 0.05, l: 2.3, w: 1.95, shape: "cast", gun: 4.2, cal: 2.7, brake: 2, mantlet: 0.6, cupola: 1, bustle: true },
    paint: "ukod", mark: "star", extras: ["spares", "stowage"]
  },
  sherman76: {
    name: "M4A3(76)W Sherman", hp: 105, damage: 42, accuracy: 0.66, range: 0.21, speed: 0.024,
    L: 5.9, W: 2.62, track: 0.42, vis: 0.35, nose: "round", glacis: 0.22, deck: 0.3,
    turret: { at: 0.04, l: 2.6, w: 2.0, shape: "cast76", gun: 4.1, cal: 2.6, brake: 2, mantlet: 0.55, cupola: 1, mg: true },
    paint: "od", mark: "star", extras: ["spares", "stowage", "tools"]
  },
  shermanusmc: {
    name: "M4A3 Sherman (USMC)", hp: 110, damage: 30, accuracy: 0.62, range: 0.18, speed: 0.022,
    L: 5.9, W: 2.62, track: 0.42, vis: 0.35, nose: "round", glacis: 0.22, deck: 0.3,
    turret: { at: 0.05, l: 2.3, w: 1.95, shape: "cast", gun: 2.7, cal: 2.5, mantlet: 0.62, cupola: 1, mg: true },
    paint: "usmc", extras: ["planks", "sand", "stowage"]
  },
  panzer4: {
    name: "Panzer IV Ausf. H", hp: 105, damage: 38, accuracy: 0.64, range: 0.2, speed: 0.021,
    L: 5.92, W: 2.88, track: 0.4, vis: 0.25, nose: "chamfer", glacis: 0.14, deck: 0.32,
    turret: { at: -0.02, l: 2.4, w: 1.85, shape: "box", gun: 3.6, cal: 2.4, brake: 2, mantlet: 0.4, cupola: 0, skirt: true },
    skirts: true, paint: "ambush", mark: "cross", extras: ["spares", "exhaust"]
  },
  panzer4f2: {
    name: "Panzer IV Ausf. F2", hp: 95, damage: 36, accuracy: 0.64, range: 0.2, speed: 0.022,
    L: 5.92, W: 2.88, track: 0.4, vis: 0.3, nose: "chamfer", glacis: 0.14, deck: 0.32,
    turret: { at: -0.02, l: 2.4, w: 1.85, shape: "box", gun: 3.2, cal: 2.3, brake: 1, mantlet: 0.4, cupola: 0 },
    paint: "dak", mark: "cross", extras: ["jerry", "stowage", "exhaust"]
  },
  panzer3: {
    name: "Panzer III Ausf. J", hp: 85, damage: 26, accuracy: 0.6, range: 0.17, speed: 0.025,
    L: 5.56, W: 2.95, track: 0.38, vis: 0.3, nose: "chamfer", glacis: 0.12, deck: 0.34,
    turret: { at: 0.0, l: 2.2, w: 1.8, shape: "box", gun: 2.4, cal: 2.1, mantlet: 0.42, cupola: 0 },
    paint: "dak", mark: "cross", extras: ["jerry", "spares", "exhaust"]
  },
  tiger: {
    name: "Tiger I", hp: 190, damage: 58, accuracy: 0.72, range: 0.24, speed: 0.015,
    L: 6.32, W: 3.56, track: 0.72, vis: 0.32, nose: "square", glacis: 0.1, deck: 0.3,
    turret: { at: 0.0, l: 3.1, w: 2.6, shape: "horseshoe", gun: 4.9, cal: 2.9, brake: 2, mantlet: 0.62, cupola: -1 },
    paint: "ambush", mark: "cross", extras: ["tools", "exhaust"]
  },
  kingtiger: {
    name: "Tiger II (King Tiger)", hp: 230, damage: 66, accuracy: 0.74, range: 0.26, speed: 0.012,
    L: 7.38, W: 3.75, track: 0.8, vis: 0.18, nose: "chamfer", glacis: 0.2, deck: 0.3,
    turret: { at: -0.08, l: 3.7, w: 2.4, shape: "wedge", gun: 6.2, cal: 3, brake: 2, mantlet: 0.48, cupola: -1 },
    skirts: true, paint: "ambush", mark: "cross", extras: ["tools", "exhaust"]
  },
  panther: {
    name: "Panther Ausf. G", hp: 150, damage: 55, accuracy: 0.72, range: 0.25, speed: 0.019,
    L: 6.87, W: 3.42, track: 0.66, vis: 0.15, nose: "chamfer", glacis: 0.22, deck: 0.3,
    turret: { at: 0.02, l: 3.0, w: 2.1, shape: "wedge", gun: 5.2, cal: 2.6, brake: 2, mantlet: 0.5, cupola: -1 },
    skirts: true, paint: "ambush", mark: "cross", extras: ["tools", "exhaust"]
  },
  stug3: {
    name: "StuG III Ausf. G", hp: 95, damage: 40, accuracy: 0.66, range: 0.21, speed: 0.02, fixed: true,
    L: 5.38, W: 2.95, track: 0.4, vis: 0.22, nose: "chamfer", glacis: 0.12, deck: 0.32,
    casemate: { at: 0.1, l: 2.4, w: 2.25, gun: 3.6, cal: 2.4, brake: 2, y: 0.15 },
    skirts: true, paint: "ambush", mark: "cross", extras: ["spares", "exhaust"]
  },
  crusader: {
    name: "Crusader Mk III", hp: 75, damage: 26, accuracy: 0.58, range: 0.17, speed: 0.028,
    L: 5.97, W: 2.77, track: 0.3, vis: 0.35, nose: "chamfer", glacis: 0.16, deck: 0.36,
    turret: { at: 0.1, l: 2.0, w: 1.75, shape: "hex", gun: 2.6, cal: 2.2, mantlet: 0.45, cupola: -1 },
    paint: "ukdesert", mark: "flash", extras: ["jerry", "stowage"]
  },
  grant: {
    name: "M3 Grant", hp: 105, damage: 32, accuracy: 0.58, range: 0.18, speed: 0.019,
    L: 5.64, W: 2.72, track: 0.42, vis: 0.32, nose: "round", glacis: 0.24, deck: 0.3,
    turret: { at: -0.02, y: -0.35, l: 1.8, w: 1.55, shape: "cast", gun: 2.0, cal: 1.9, mantlet: 0.5, cupola: 0 },
    sponson: { at: 0.2, gun: 2.6, cal: 2.5 },
    paint: "ukdesert", mark: "flash", extras: ["stowage", "jerry"]
  },
  valentine: {
    name: "Valentine Mk III", hp: 110, damage: 22, accuracy: 0.56, range: 0.15, speed: 0.018,
    L: 5.41, W: 2.63, track: 0.36, vis: 0.3, nose: "chamfer", glacis: 0.14, deck: 0.34,
    turret: { at: 0.04, l: 1.8, w: 1.6, shape: "box", gun: 2.0, cal: 1.9, mantlet: 0.45 },
    paint: "ukdesert", mark: "flash", extras: ["stowage", "jerry"]
  },
  m13: {
    name: "M13/40", hp: 70, damage: 22, accuracy: 0.55, range: 0.15, speed: 0.02,
    L: 4.92, W: 2.2, track: 0.26, vis: 0.3, nose: "chamfer", glacis: 0.2, deck: 0.32,
    turret: { at: 0.05, y: -0.12, l: 1.6, w: 1.3, shape: "box", gun: 1.5, cal: 2.0, mantlet: 0.45 },
    paint: "italy", extras: ["spares", "jerry"]
  },
  t34: {
    name: "T-34/76 (1943)", hp: 110, damage: 34, accuracy: 0.6, range: 0.19, speed: 0.026,
    L: 6.68, W: 3.0, track: 0.5, vis: 0.3, nose: "chamfer", glacis: 0.24, deck: 0.28,
    turret: { at: 0.14, l: 2.5, w: 2.05, shape: "hex", gun: 3.0, cal: 2.5, mantlet: 0.42, twin: true },
    paint: "soviet", mark: "triangle", extras: ["drums", "log"]
  },
  kv1: {
    name: "KV-1", hp: 160, damage: 34, accuracy: 0.6, range: 0.19, speed: 0.016,
    L: 6.75, W: 3.32, track: 0.7, vis: 0.28, nose: "chamfer", glacis: 0.14, deck: 0.3,
    turret: { at: 0.04, l: 2.6, w: 2.2, shape: "box", gun: 3.0, cal: 2.5, mantlet: 0.4, cupola: -1 },
    paint: "soviet", mark: "triangle", extras: ["log", "tools"]
  },
  su152: {
    name: "SU-152", hp: 150, damage: 70, accuracy: 0.56, range: 0.22, speed: 0.014, fixed: true,
    L: 6.95, W: 3.25, track: 0.7, vis: 0.28, nose: "chamfer", glacis: 0.14, deck: 0.2,
    casemate: { at: -0.06, l: 3.6, w: 2.8, gun: 4.0, cal: 3.4, brake: 2, y: 0.2 },
    paint: "soviet", mark: "triangle", extras: ["log"]
  },
  t70: {
    name: "T-70", hp: 60, damage: 18, accuracy: 0.52, range: 0.14, speed: 0.027,
    L: 4.29, W: 2.35, track: 0.3, vis: 0.3, nose: "chamfer", glacis: 0.2, deck: 0.3,
    turret: { at: 0.06, y: -0.3, l: 1.8, w: 1.4, shape: "hex", gun: 2.0, cal: 1.9, mantlet: 0.45 },
    paint: "soviet", mark: "triangle", extras: ["drums"]
  },
  m18: {
    name: "M18 Hellcat", hp: 70, damage: 44, accuracy: 0.68, range: 0.22, speed: 0.032,
    L: 5.28, W: 2.87, track: 0.37, vis: 0.3, nose: "chamfer", glacis: 0.26, deck: 0.28,
    turret: { at: 0.05, l: 2.6, w: 2.2, shape: "open", gun: 4.0, cal: 2.4, brake: 2, mantlet: 0.4, mg: true },
    paint: "od", mark: "star", extras: ["stowage"]
  },
  m36: {
    name: "M36 Jackson", hp: 95, damage: 58, accuracy: 0.7, range: 0.24, speed: 0.022,
    L: 5.88, W: 3.05, track: 0.42, vis: 0.3, nose: "round", glacis: 0.24, deck: 0.3,
    turret: { at: 0.02, l: 2.8, w: 2.4, shape: "open", gun: 4.6, cal: 2.8, brake: 2, mantlet: 0.4 },
    paint: "od", mark: "star", extras: ["stowage", "tools"]
  },
  chiha: {
    name: "Type 97 Shinhoto Chi-Ha", hp: 70, damage: 22, accuracy: 0.55, range: 0.15, speed: 0.021,
    L: 5.52, W: 2.33, track: 0.32, vis: 0.3, nose: "chamfer", glacis: 0.2, deck: 0.34,
    turret: { at: 0.1, y: 0.15, l: 2.0, w: 1.6, shape: "box", gun: 2.2, cal: 2.0, mantlet: 0.4, cupola: 0 },
    paint: "japan", mark: "band", extras: ["tools"]
  },
  hago: {
    name: "Type 95 Ha-Go", hp: 50, damage: 16, accuracy: 0.5, range: 0.13, speed: 0.025,
    L: 4.38, W: 2.06, track: 0.3, vis: 0.3, nose: "chamfer", glacis: 0.22, deck: 0.34,
    turret: { at: 0.12, y: -0.25, l: 1.6, w: 1.3, shape: "box", gun: 1.4, cal: 1.8, mantlet: 0.45 },
    paint: "japan", mark: "band"
  }
};

export const TANK_INFO: Record<VehicleModel, Pick<Vehicle, "name" | "hp" | "damage" | "accuracy" | "range" | "speed" | "fixed">> =
  Object.fromEntries(
    Object.entries(VEHICLES).map(([k, v]) => [k, { name: v.name, hp: v.hp, damage: v.damage, accuracy: v.accuracy, range: v.range, speed: v.speed, fixed: v.fixed }])
  ) as Record<VehicleModel, Vehicle>;

function hullPath(xa: number, xb: number, hh: number, nose: Vehicle["nose"], c: number, rear = 1.4) {
  const r = Math.min(rear, hh);
  const front =
    nose === "round"
      ? s`L${xb - c},${-hh}Q${xb},${-hh} ${xb},${-hh + c}L${xb},${hh - c}Q${xb},${hh} ${xb - c},${hh}`
      : nose === "chamfer"
        ? s`L${xb - c},${-hh}L${xb},${-hh + c}L${xb},${hh - c}L${xb - c},${hh}`
        : s`L${xb - 0.6},${-hh}L${xb},${-hh + 0.6}L${xb},${hh - 0.6}L${xb - 0.6},${hh}`;
  return r > 0.05
    ? s`M${xa + r},${-hh}${front}L${xa + r},${hh}Q${xa},${hh} ${xa},${hh - r}L${xa},${-hh + r}Q${xa},${-hh} ${xa + r},${-hh}Z`
    : s`M${xa},${-hh}${front}L${xa},${hh}Z`;
}

function trackRun(xa: number, xb: number, ya: number, h: number) {
  let links = "";
  for (let x = xa + 1.1; x < xb - 0.6; x += 1.45) links += s`M${x},${ya + 0.45}v${h - 0.9}`;
  return (
    s`<rect x="${xa}" y="${ya}" width="${xb - xa}" height="${h}" rx="${Math.min(h / 2, 2)}" fill="${TRACK}" stroke="${OUT}" stroke-width=".6"/>` +
    `<path d="${links}" stroke="#4b4c41" stroke-width=".7"/>` +
    s`<path d="M${xa + 1.2},${ya + h / 2}H${xb - 1.2}" stroke="#121310" stroke-width=".45" opacity=".7"/>`
  );
}

function barrel(xa: number, xb: number, cal: number, brake: 0 | 1 | 2 = 0) {
  const sleeve = xa + (xb - xa) * 0.32;
  let o =
    s`<rect x="${xa}" y="${-cal * 0.62}" width="${sleeve - xa}" height="${cal * 1.24}" fill="${STEEL}" stroke="${OUT}" stroke-width=".5"/>` +
    s`<rect x="${sleeve - 0.2}" y="${-cal / 2}" width="${xb - sleeve}" height="${cal}" fill="${STEEL}" stroke="${OUT}" stroke-width=".5"/>` +
    s`<path d="M${xa + 0.4},${-cal * 0.2}H${xb - 0.6}" stroke="#fff" stroke-opacity=".2" stroke-width="${Math.max(0.4, cal * 0.2)}"/>`;
  if (brake === 2)
    o +=
      s`<rect x="${xb - 3.3}" y="${-cal * 0.95}" width="1.5" height="${cal * 1.9}" rx=".3" fill="${STEEL}" stroke="${OUT}" stroke-width=".45"/>` +
      s`<rect x="${xb - 1.5}" y="${-cal * 0.95}" width="1.5" height="${cal * 1.9}" rx=".3" fill="${STEEL}" stroke="${OUT}" stroke-width=".45"/>`;
  else if (brake === 1)
    o += s`<rect x="${xb - 2.4}" y="${-cal * 0.8}" width="2.4" height="${cal * 1.6}" rx="${cal * 0.5}" fill="${STEEL}" stroke="${OUT}" stroke-width=".45"/>`;
  return o;
}

function turretPath(shape: TurretShape, l: number, h: number) {
  const poly = (p: Pt[]) => "M" + p.map(([x, y]) => `${n2(x * l)},${n2(y * h)}`).join("L") + "Z";
  switch (shape) {
    case "cast":
    case "open":
      return s`M${0.42 * l},${-0.76 * h}Q${0.52 * l},0 ${0.42 * l},${0.76 * h}C${0.1 * l},${1.1 * h} ${-0.58 * l},${1.02 * h} ${-0.58 * l},0C${-0.58 * l},${-1.02 * h} ${0.1 * l},${-1.1 * h} ${0.42 * l},${-0.76 * h}Z`;
    case "cast76":
      return s`M${0.42 * l},${-0.7 * h}Q${0.52 * l},0 ${0.42 * l},${0.7 * h}C${0.2 * l},${1.06 * h} ${-0.35 * l},${1.02 * h} ${-0.56 * l},${0.74 * h}L${-0.6 * l},${0.5 * h}L${-0.6 * l},${-0.5 * h}L${-0.56 * l},${-0.74 * h}C${-0.35 * l},${-1.02 * h} ${0.2 * l},${-1.06 * h} ${0.42 * l},${-0.7 * h}Z`;
    case "box":
      return poly([[0.5, -0.58], [0.5, 0.58], [0.32, 1], [-0.46, 1], [-0.52, 0.86], [-0.52, -0.86], [-0.46, -1], [0.32, -1]]);
    case "hex":
      return poly([[0.5, -0.44], [0.5, 0.44], [0.14, 1], [-0.48, 0.84], [-0.5, 0.6], [-0.5, -0.6], [-0.48, -0.84], [0.14, -1]]);
    case "wedge":
      return poly([[0.5, -0.5], [0.5, 0.5], [-0.42, 1], [-0.52, 0.9], [-0.52, -0.9], [-0.42, -1]]);
    case "horseshoe":
      return s`M${0.46 * l},${-0.9 * h}L${0.46 * l},${0.9 * h}L${-0.12 * l},${h}C${-0.6 * l},${h} ${-0.6 * l},${-h} ${-0.12 * l},${-h}Z`;
  }
}

function cupola(x: number, y: number, rad: number, base: string) {
  let blocks = "";
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    blocks += s`<rect x="${x + Math.cos(a) * rad * 0.82 - 0.3}" y="${y + Math.sin(a) * rad * 0.82 - 0.3}" width=".6" height=".6" fill="#1b1c17"/>`;
  }
  return (
    s`<circle cx="${x}" cy="${y}" r="${rad}" fill="${shade(base, -0.12)}" stroke="${OUT}" stroke-width=".55"/>` +
    s`<circle cx="${x}" cy="${y}" r="${rad * 0.62}" fill="${shade(base, 0.06)}" stroke="${OUT}" stroke-width=".4"/>` +
    s`<path d="M${x - rad * 0.62},${y}H${x + rad * 0.62}" stroke="${OUT}" stroke-width=".35"/>` +
    blocks
  );
}

function hatch(x: number, y: number, w: number, h: number, base: string) {
  return s`<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.3}" fill="${shade(base, 0.05)}" stroke="${OUT}" stroke-width=".45"/><path d="M${x - w * 0.3},${y}H${x + w * 0.3}" stroke="${OUT}" stroke-width=".3" opacity=".6"/>`;
}

function turretSvg(t: Turret, paint: Paint, mark: Vehicle["mark"], id: string, r: () => number) {
  const l = t.l * S;
  const h = (t.w * S) / 2;
  const d = turretPath(t.shape, l, h);
  const fx = t.shape === "cast" || t.shape === "open" || t.shape === "cast76" ? 0.46 * l : t.shape === "horseshoe" ? 0.46 * l : 0.5 * l;
  const mh = h * (t.mantlet ?? 0.5);
  const mw = Math.max(1.6, 0.45 * S);
  const tip = fx + mw + t.gun * S;
  const base = paint.base;
  let o = "";
  o += s`<g transform="translate(1.5 1.9)" opacity=".3"><path d="${d}"/><rect x="${fx}" y="${-t.cal / 2}" width="${tip - fx}" height="${t.cal}"/></g>`;
  if (t.skirt) o += s`<path d="${d}" transform="translate(-1 0) scale(1.16 1.26)" fill="${shade(base, -0.08)}" stroke="${OUT}" stroke-width=".55"/>`;
  if (t.bustle) o += s`<rect x="${-0.58 * l - 0.55 * S}" y="${-h * 0.46}" width="${0.6 * S}" height="${h * 0.92}" rx=".6" fill="${shade(base, -0.06)}" stroke="${OUT}" stroke-width=".5"/>`;
  o += barrel(fx + mw * 0.5, tip, t.cal, t.brake);
  o += `<path d="${d}" fill="${base}" stroke="${OUT}" stroke-width=".7"/>`;
  o += `<g clip-path="url(#${id}t)">${spots(paint, -0.6 * l, 0.5 * l, -h, h, h * 2, r)}`;
  if (mark === "band") o += s`<rect x="${-0.12 * l}" y="${-h * 1.2}" width="${0.12 * l}" height="${h * 2.4}" fill="#e9e4d4"/>`;
  o += `</g>`;
  if (t.shape === "open") {
    o += s`<path d="${d}" transform="translate(${-0.04 * l} 0) scale(.78)" fill="#1d1e18" stroke="${OUT}" stroke-width=".4"/>`;
    o += s`<rect x="${-0.2 * l}" y="${-t.cal * 0.7}" width="${fx - -0.2 * l}" height="${t.cal * 1.4}" fill="${STEEL}"/>`;
    o += s`<circle cx="${-0.12 * l}" cy="${-h * 0.45}" r="1.3" fill="${paint.crew}" stroke="${OUT}" stroke-width=".4"/><circle cx="${-0.12 * l}" cy="${h * 0.45}" r="1.3" fill="${paint.crew}" stroke="${OUT}" stroke-width=".4"/><circle cx="${-0.36 * l}" cy="${h * 0.1}" r="1.3" fill="${paint.crew}" stroke="${OUT}" stroke-width=".4"/>`;
  }
  o += `<path d="${d}" fill="url(#${id}r)"/>`;
  o += s`<rect x="${fx - 0.8}" y="${-mh}" width="${mw + 0.8}" height="${mh * 2}" rx="${Math.min(mh, 1.2)}" fill="${shade(base, -0.1)}" stroke="${OUT}" stroke-width=".55"/>`;
  if (mark === "triangle") o += s`<path d="M${0.15 * l},0L${-0.25 * l},${-h * 0.42}L${-0.25 * l},${h * 0.42}Z" fill="none" stroke="#efece2" stroke-width="1"/>`;
  if (t.shape !== "open") {
    const cy = t.cupola === undefined ? null : t.cupola * h * 0.45;
    if (t.twin) {
      o += cupola(-0.12 * l, -h * 0.42, 0.3 * S, base) + cupola(-0.12 * l, h * 0.42, 0.3 * S, base);
    } else {
      if (cy !== null) o += cupola(t.cupola === 0 ? -0.34 * l : -0.22 * l, cy, 0.34 * S, base);
      o += hatch(-0.1 * l, cy === null ? 0 : cy === 0 ? h * 0.5 : -cy, 0.5 * S, 0.42 * S, base);
    }
  }
  if (t.mg) o += s`<path d="M${-0.28 * l},${h * 0.5}L${0.25 * l},${h * 0.62}" stroke="${STEEL}" stroke-width=".9" stroke-linecap="round"/>`;
  return o;
}

/** Returns [svg, width, height]. A turret, if any, is a <g class="turret"> rotated about its ring by the simulation. */
export function tankArt(model: VehicleModel, opts: { winter?: boolean; desert?: boolean } = {}): [string, number, number] {
  const v = VEHICLES[model];
  const id = nextId();
  const r = rng(hash(model) ^ uid);
  let paint: Paint = PAINT[opts.desert ? (DESERT[v.paint] ?? v.paint) : v.paint];
  if (opts.winter) paint = winterOf(paint);
  const L = v.L * S;
  const W = v.W * S;
  const x0 = -L / 2;
  const x1 = L / 2;
  const tw = v.track * S;
  const hh = W / 2 - tw * v.vis;
  const c = v.nose === "round" ? hh * 0.42 : v.nose === "chamfer" ? hh * 0.2 : 0.6;
  const hull = hullPath(x0, x1, hh, v.nose, c);
  const base = paint.base;
  const xg = x1 - v.glacis * L;
  const xd = x0 + v.deck * L;

  let o = `<defs><clipPath id="${id}h"><path d="${hull}"/></clipPath>`;
  if (v.turret) o += `<clipPath id="${id}t"><path d="${turretPath(v.turret.shape, v.turret.l * S, (v.turret.w * S) / 2)}"/></clipPath>`;
  o +=
    `<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>` +
    `<radialGradient id="${id}r" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>`;

  // Running gear.
  o += trackRun(x0 + L * 0.02, x1 - L * 0.035, -W / 2, tw) + trackRun(x0 + L * 0.02, x1 - L * 0.035, W / 2 - tw, tw);
  if (v.extras?.includes("drums"))
    for (const sy of [-1, 1])
      o += s`<rect x="${x0 + L * 0.06}" y="${sy * (W / 2 - tw * 0.5) - 2.2}" width="${0.9 * S}" height="4.4" rx="2" fill="#3f4826" stroke="${OUT}" stroke-width=".5"/>`;
  if (v.skirts) {
    let plates = "";
    const n = Math.round((L * 0.84) / (0.95 * S));
    const pw = (L * 0.86) / n;
    for (const sy of [-1, 1])
      for (let i = 0; i < n; i++) {
        if (r() < 0.12) continue; // a plate lost in the fighting
        const px = x0 + L * 0.07 + i * pw;
        plates += s`<rect x="${px}" y="${sy < 0 ? -W / 2 - 0.4 : W / 2 - 1.4}" width="${pw - 0.5}" height="1.8" fill="${shade(base, -0.06)}" stroke="${OUT}" stroke-width=".45"/>`;
      }
    o += plates;
  }

  // Hull.
  o += `<path d="${hull}" fill="${base}" stroke="${OUT}" stroke-width=".75"/>`;
  o += `<g clip-path="url(#${id}h)">${spots(paint, x0, x1, -hh, hh, hh * 2, r)}`;
  o += `<path d="${hullPath(xg, x1, hh, v.nose, c, 0)}" fill="#fff" opacity=".12"/>`;
  o += s`<rect x="${x0 - 1}" y="${-hh - 1}" width="${xd - x0 + 1}" height="${hh * 2 + 2}" fill="#000" opacity=".12"/>`;
  o += `</g>`;
  // Engine deck: louvres and access plates.
  let grille = "";
  const gx0 = x0 + L * 0.05;
  for (let x = gx0; x < xd - 1.2; x += 1.25) grille += s`M${x},${-hh * 0.5}v${hh}`;
  o += s`<rect x="${gx0 - 0.8}" y="${-hh * 0.56}" width="${xd - gx0}" height="${hh * 1.12}" rx=".6" fill="${shade(base, -0.18)}" stroke="${OUT}" stroke-width=".45"/><path d="${grille}" stroke="${OUT}" stroke-width=".45" opacity=".75"/>`;
  o += s`<path d="M${xd},${-hh + 0.8}V${hh - 0.8}M${xg},${-hh + 0.8}V${hh - 0.8}" stroke="${OUT}" stroke-width=".45" opacity=".55"/>`;
  // Driver's and hull gunner's hatches, bow machine gun.
  if (!v.casemate || v.casemate.at < 0) {
    o += hatch(xg - 0.32 * S, -hh * 0.48, 0.55 * S, 0.5 * S, base);
    if (!v.sponson) o += hatch(xg - 0.32 * S, hh * 0.48, 0.55 * S, 0.5 * S, base);
  }
  if (!v.casemate && !v.sponson) o += s`<path d="M${xg + 0.4 * S},${hh * 0.48}h${0.5 * S}" stroke="${STEEL}" stroke-width="1.1" stroke-linecap="round"/>`;

  // Kit on the hull.
  const ex = new Set(v.extras ?? []);
  if (ex.has("exhaust")) o += s`<rect x="${x0 - 0.9}" y="${-hh * 0.6}" width="1.5" height="${hh * 0.4}" rx=".7" fill="#3b2f25" stroke="${OUT}" stroke-width=".4"/><rect x="${x0 - 0.9}" y="${hh * 0.2}" width="1.5" height="${hh * 0.4}" rx=".7" fill="#3b2f25" stroke="${OUT}" stroke-width=".4"/>`;
  if (ex.has("log")) {
    o += s`<rect x="${x0 - 2.6}" y="${-hh * 0.95}" width="2.6" height="${hh * 1.9}" rx="1.3" fill="#6b4f34" stroke="${OUT}" stroke-width=".5"/>`;
    o += s`<path d="M${x0 - 1.3},${-hh * 0.9}V${hh * 0.9}" stroke="#4d3826" stroke-width=".4"/>`;
  }
  if (ex.has("stowage")) {
    o += s`<rect x="${x0 + L * 0.03}" y="${-hh * 0.8}" width="${L * 0.09}" height="${hh * 1.6}" rx="1.6" fill="#6f6b4b" stroke="${OUT}" stroke-width=".5"/>`;
    o += s`<path d="M${x0 + L * 0.06},${-hh * 0.8}v${hh * 1.6}M${x0 + L * 0.095},${-hh * 0.8}v${hh * 1.6}" stroke="#2f2d1f" stroke-width=".4"/>`;
    o += s`<rect x="${x0 + L * 0.14}" y="${hh * 0.35}" width="${0.5 * S}" height="${0.35 * S}" fill="#5a5338" stroke="${OUT}" stroke-width=".4"/>`;
  }
  if (ex.has("jerry"))
    for (let i = 0; i < 3; i++) o += s`<rect x="${x0 + L * 0.03 + i * 0.36 * S}" y="${-hh + 0.6}" width="${0.3 * S}" height="${0.48 * S}" fill="#8a8461" stroke="${OUT}" stroke-width=".4"/>`;
  if (ex.has("tools")) o += s`<path d="M${x0 + L * 0.36},${-hh + 0.9}h${L * 0.26}" stroke="#7a5a3a" stroke-width="1" stroke-linecap="round"/><path d="M${x0 + L * 0.62},${-hh + 0.9}h${0.25 * S}" stroke="${STEEL}" stroke-width="1.4"/>`;
  if (ex.has("planks"))
    for (const sy of [-1, 1]) {
      o += s`<rect x="${x0 + L * 0.3}" y="${sy * (hh - 0.9) - 0.9}" width="${L * 0.42}" height="1.8" fill="#8b6b42" stroke="${OUT}" stroke-width=".4"/>`;
      let seams = "";
      for (let x = x0 + L * 0.3 + 3; x < x0 + L * 0.72; x += 3.2) seams += s`M${x},${sy * (hh - 0.9) - 0.9}v1.8`;
      o += `<path d="${seams}" stroke="#5c4429" stroke-width=".35"/>`;
    }
  if (ex.has("sand"))
    for (let i = 0; i < 6; i++)
      o += s`<rect x="${xg + 0.6 + (i % 2) * 0.45 * S}" y="${-hh * 0.8 + Math.floor(i / 2) * hh * 0.55}" width="${0.42 * S}" height="${0.3 * S}" rx="1" fill="#a99366" stroke="${OUT}" stroke-width=".35"/>`;
  if (ex.has("spares")) {
    const sx = xg + (x1 - xg) * 0.25;
    for (let i = 0; i < 4; i++) {
      const sy = -hh * 0.62 + i * hh * 0.42;
      o += s`<rect x="${sx}" y="${sy - 1.3}" width="${0.32 * S}" height="2.6" fill="${TRACK}" stroke="${OUT}" stroke-width=".35"/>`;
    }
  }

  // Markings.
  if (v.mark === "star") {
    const sx = x0 + L * 0.19;
    const rr = Math.min(hh * 0.55, 0.5 * S);
    o += s`<circle cx="${sx}" cy="0" r="${rr}" fill="none" stroke="#ecebe2" stroke-width=".8" opacity=".9"/>` + star(sx, 0, rr * 0.86, "#ecebe2", Math.PI / 2, ` opacity=".9"`);
  } else if (v.mark === "cross") {
    o += balkenkreuz(x0 + L * 0.2, -hh + 1.6, 1.6) + balkenkreuz(x0 + L * 0.2, hh - 1.6, 1.6);
  } else if (v.mark === "flash") {
    o += s`<g transform="translate(${x1 - L * 0.08} ${-hh + 1.4})"><rect x="-1.6" y="-.7" width="3.2" height="1.4" fill="#ecebe2"/><rect x="-.55" y="-.7" width="1.1" height="1.4" fill="#a3262a"/></g>`;
  }

  // Sponson gun (M3 Grant's 75 mm, right side).
  if (v.sponson) {
    const sx = x0 + L * (0.5 + v.sponson.at);
    const sy = hh * 0.5;
    o += `<g transform="translate(${n2(sx)} ${n2(sy)})">${barrel(0, v.sponson.gun * S, v.sponson.cal)}${s`<circle r="${0.55 * S}" fill="${shade(base, -0.05)}" stroke="${OUT}" stroke-width=".6"/>`}</g>`;
  }

  // Casemate (StuG III, SU-152): fixed superstructure and gun.
  if (v.casemate) {
    const cm = v.casemate;
    const cx = cm.at * L;
    const ca = cx - (cm.l * S) / 2;
    const cb = cx + (cm.l * S) / 2;
    const cw = (cm.w * S) / 2;
    const ch = cw * 0.28;
    const gy = (cm.y ?? 0) * S;
    const cd = s`M${ca},${-cw}L${cb - ch},${-cw}L${cb},${-cw + ch}L${cb},${cw - ch}L${cb - ch},${cw}L${ca},${cw}Z`;
    o += `<defs><clipPath id="${id}c"><path d="${cd}"/></clipPath></defs>`;
    o += `<path d="${cd}" transform="translate(1.5 1.9)" opacity=".3"/>`;
    o += `<g transform="translate(0 ${n2(gy)})">${barrel(cb - 1, cb + cm.gun * S, cm.cal, cm.brake)}</g>`;
    o += `<path d="${cd}" fill="${base}" stroke="${OUT}" stroke-width=".7"/>`;
    o += `<g clip-path="url(#${id}c)">${spots(paint, ca, cb, -cw, cw, cw * 2, r)}</g>`;
    o += `<path d="${cd}" fill="url(#${id}r)"/>`;
    o += s`<rect x="${cb - 1.6}" y="${gy - cm.cal * 1.3}" width="${0.5 * S}" height="${cm.cal * 2.6}" rx="${cm.cal}" fill="${shade(base, -0.1)}" stroke="${OUT}" stroke-width=".5"/>`;
    o += cupola(ca + cm.l * S * 0.3, -cw * 0.5, 0.34 * S, base) + hatch(ca + cm.l * S * 0.3, cw * 0.45, 0.6 * S, 0.45 * S, base);
    if (v.mark === "triangle") o += s`<path d="M${cx + cm.l * S * 0.15},0L${cx - cm.l * S * 0.2},${-cw * 0.35}L${cx - cm.l * S * 0.2},${cw * 0.35}Z" fill="none" stroke="#efece2" stroke-width="1"/>`;
  }

  // Light from above, then the turret on top.
  o += `<path d="${hull}" fill="url(#${id}l)"/>`;
  if (v.turret) {
    const t = v.turret;
    o += `<g transform="translate(${n2(t.at * L)} ${n2((t.y ?? 0) * S)})"><g class="turret">${turretSvg(t, paint, v.mark, id, r)}</g></g>`;
  }

  const pad = 2;
  const vx = x0 - pad - (ex.has("log") ? 2.6 : 0);
  const vy = -W / 2 - pad;
  const vh = W + pad * 2;
  // Centre the drawing on the hull so the simulation's position is the vehicle's middle.
  const half = Math.max(-vx, x1 + pad);
  return [
    s`<svg viewBox="${-half} ${vy} ${half * 2} ${vh}" width="${half * 2}" height="${vh}" overflow="visible" aria-hidden="true">${o}</svg>`,
    n2(half * 2),
    n2(vh)
  ];
}

/* ============================================================== aircraft */

export type PlaneModel =
  | "p51"
  | "spitfire"
  | "p47"
  | "b17"
  | "bf109"
  | "fw190"
  | "hurricane"
  | "p40"
  | "ju87"
  | "il2"
  | "yak9"
  | "f4u"
  | "f6f"
  | "a6m";

type Plane = {
  name: string;
  unit: string;
  speed: number;
  role: "fighter" | "attack" | "bomber";
  span: number;
  len: number;
  root: number;
  tip: number;
  sweep: number;
  wingAt: number; // nose to wing leading edge at the root, m
  tipShape: "round" | "square" | "ellipse";
  tail: { span: number; root: number; tip: number };
  fuse: number;
  profile: "inline" | "radial" | "bomber";
  canopy: { at: number; l: number; bubble?: boolean };
  paint: string;
  camo?: { color: string; kind: "disruptive" | "mottle" };
  desert?: { paint: string; camo?: { color: string; kind: "disruptive" | "mottle" } };
  mark: "usstar" | "roundel" | "cross" | "redstar" | "hinomaru";
  spinner: string;
  cowl?: string;
  prop: number;
  engines?: number[]; // nacelle positions out from the centreline, m
  shark?: boolean;
  cannons?: boolean;
};

const PLANES: Record<PlaneModel, Plane> = {
  p51: {
    name: "P-51D Mustang", unit: "354th Fighter Group, US Ninth Air Force", speed: 0.3, role: "fighter",
    span: 11.28, len: 9.83, root: 2.6, tip: 1.15, sweep: 0.35, wingAt: 3.2, tipShape: "square",
    tail: { span: 4.2, root: 1.3, tip: 0.7 }, fuse: 1.05, profile: "inline", canopy: { at: 4.1, l: 1.6, bubble: true },
    paint: "#bcc2c6", mark: "usstar", spinner: "#2a4f9a", cowl: "#2a4f9a", prop: 3.4
  },
  spitfire: {
    name: "Spitfire Mk IX", unit: "No. 602 Squadron, RAF", speed: 0.29, role: "fighter",
    span: 11.23, len: 9.47, root: 2.5, tip: 0.9, sweep: 0.2, wingAt: 2.8, tipShape: "ellipse",
    tail: { span: 3.3, root: 1.1, tip: 0.6 }, fuse: 1.0, profile: "inline", canopy: { at: 4.0, l: 1.4 },
    paint: "#7f8789", camo: { color: "#4f5a3c", kind: "disruptive" },
    desert: { paint: "#c7ae7b", camo: { color: "#7a5b3a", kind: "disruptive" } },
    mark: "roundel", spinner: "#7f8789", prop: 3.3
  },
  p47: {
    name: "P-47D Thunderbolt", unit: "365th Fighter Group, US Ninth Air Force", speed: 0.28, role: "attack",
    span: 12.42, len: 11.0, root: 2.9, tip: 1.3, sweep: 0.3, wingAt: 3.7, tipShape: "ellipse",
    tail: { span: 4.6, root: 1.5, tip: 0.8 }, fuse: 1.5, profile: "radial", canopy: { at: 4.7, l: 1.7, bubble: true },
    paint: "#5a5f3b", mark: "usstar", spinner: "#3a3d2a", cowl: "#c9a227", prop: 4.0
  },
  b17: {
    name: "B-17G Flying Fortress", unit: "US Eighth Air Force", speed: 0.15, role: "bomber",
    span: 31.62, len: 22.66, root: 5.6, tip: 2.2, sweep: 1.6, wingAt: 8.6, tipShape: "round",
    tail: { span: 13.3, root: 4.2, tip: 1.8 }, fuse: 2.4, profile: "bomber", canopy: { at: 4.3, l: 1.8 },
    paint: "#5c613f", mark: "usstar", spinner: "#3a3d2a", prop: 3.5, engines: [4.4, 8.4]
  },
  bf109: {
    name: "Bf 109 G-6", unit: "Jagdgeschwader 27, Luftwaffe", speed: 0.3, role: "fighter",
    span: 9.92, len: 9.02, root: 2.1, tip: 1.1, sweep: 0.3, wingAt: 2.9, tipShape: "square",
    tail: { span: 3.0, root: 1.0, tip: 0.6 }, fuse: 0.95, profile: "inline", canopy: { at: 4.1, l: 1.4 },
    paint: "#7b8186", camo: { color: "#575d64", kind: "mottle" },
    desert: { paint: "#b99c68", camo: { color: "#7f8370", kind: "mottle" } },
    mark: "cross", spinner: "#1b1b1b", prop: 3.0
  },
  fw190: {
    name: "Fw 190 A-8", unit: "Jagdgeschwader 26, Luftwaffe", speed: 0.31, role: "attack",
    span: 10.51, len: 8.95, root: 2.3, tip: 1.2, sweep: 0.3, wingAt: 2.4, tipShape: "round",
    tail: { span: 3.65, root: 1.1, tip: 0.6 }, fuse: 1.2, profile: "radial", canopy: { at: 4.3, l: 1.6 },
    paint: "#6e747a", camo: { color: "#4f565c", kind: "mottle" }, mark: "cross", spinner: "#1b1b1b", cowl: "#c9a227", prop: 3.3
  },
  hurricane: {
    name: "Hurricane Mk IIC", unit: "No. 274 Squadron, Desert Air Force", speed: 0.26, role: "attack",
    span: 12.19, len: 9.84, root: 2.5, tip: 1.2, sweep: 0.3, wingAt: 2.9, tipShape: "round",
    tail: { span: 3.3, root: 1.2, tip: 0.7 }, fuse: 1.2, profile: "inline", canopy: { at: 4.4, l: 1.5 },
    paint: "#c7ae7b", camo: { color: "#7a5b3a", kind: "disruptive" }, mark: "roundel", spinner: "#2b2b2b", prop: 3.4
  },
  p40: {
    name: "Kittyhawk Mk III (P-40K)", unit: "No. 112 Squadron, Desert Air Force", speed: 0.27, role: "attack",
    span: 11.38, len: 10.16, root: 2.6, tip: 1.2, sweep: 0.35, wingAt: 3.3, tipShape: "round",
    tail: { span: 4.0, root: 1.3, tip: 0.7 }, fuse: 1.2, profile: "inline", canopy: { at: 4.6, l: 1.5 },
    paint: "#c4ab78", camo: { color: "#6f5236", kind: "disruptive" }, mark: "roundel", spinner: "#a3262a", prop: 3.4, shark: true
  },
  ju87: {
    name: "Ju 87 Stuka", unit: "Sturzkampfgeschwader 2, Luftwaffe", speed: 0.2, role: "attack",
    span: 13.8, len: 11.0, root: 2.8, tip: 1.4, sweep: 0.4, wingAt: 3.6, tipShape: "square",
    tail: { span: 4.6, root: 1.4, tip: 0.9 }, fuse: 1.25, profile: "inline", canopy: { at: 4.6, l: 3.2 },
    paint: "#4b5a3a", camo: { color: "#37422c", kind: "disruptive" },
    desert: { paint: "#b79a6a", camo: { color: "#6e6e4c", kind: "mottle" } },
    mark: "cross", spinner: "#1b1b1b", prop: 3.4, cannons: true
  },
  il2: {
    name: "Il-2 Shturmovik", unit: "Soviet 2nd Air Army", speed: 0.21, role: "attack",
    span: 14.6, len: 11.6, root: 2.9, tip: 1.3, sweep: 0.6, wingAt: 4.3, tipShape: "round",
    tail: { span: 4.9, root: 1.5, tip: 0.8 }, fuse: 1.4, profile: "inline", canopy: { at: 5.0, l: 2.8 },
    paint: "#56623a", camo: { color: "#2d3022", kind: "disruptive" }, mark: "redstar", spinner: "#2d3022", prop: 3.6
  },
  yak9: {
    name: "Yak-9", unit: "Soviet 2nd Air Army", speed: 0.3, role: "fighter",
    span: 9.74, len: 8.55, root: 2.2, tip: 1.0, sweep: 0.3, wingAt: 2.5, tipShape: "round",
    tail: { span: 3.2, root: 1.0, tip: 0.6 }, fuse: 1.0, profile: "inline", canopy: { at: 4.0, l: 1.5 },
    paint: "#7c858a", camo: { color: "#525a5f", kind: "disruptive" }, mark: "redstar", spinner: "#a3262a", prop: 3.0
  },
  f4u: {
    name: "F4U-1D Corsair", unit: "VMF-124, US Marine Corps", speed: 0.3, role: "attack",
    span: 12.5, len: 10.2, root: 2.9, tip: 1.3, sweep: 0.3, wingAt: 4.2, tipShape: "round",
    tail: { span: 5.0, root: 1.5, tip: 0.8 }, fuse: 1.35, profile: "radial", canopy: { at: 5.6, l: 1.6 },
    paint: "#1f2c4a", mark: "usstar", spinner: "#1f2c4a", prop: 4.0
  },
  f6f: {
    name: "F6F-5 Hellcat", unit: "VF-80, USS Ticonderoga", speed: 0.29, role: "fighter",
    span: 13.06, len: 10.24, root: 2.9, tip: 1.5, sweep: 0.2, wingAt: 3.4, tipShape: "square",
    tail: { span: 5.0, root: 1.5, tip: 0.9 }, fuse: 1.5, profile: "radial", canopy: { at: 4.5, l: 1.6 },
    paint: "#23324f", mark: "usstar", spinner: "#23324f", prop: 4.0
  },
  a6m: {
    name: "A6M5 Zero", unit: "27th Air Flotilla, Imperial Japanese Navy", speed: 0.29, role: "fighter",
    span: 11.0, len: 9.12, root: 2.5, tip: 1.0, sweep: 0.3, wingAt: 2.7, tipShape: "round",
    tail: { span: 4.0, root: 1.3, tip: 0.7 }, fuse: 1.1, profile: "radial", canopy: { at: 4.0, l: 2.3 },
    paint: "#3d4a33", mark: "hinomaru", spinner: "#2b2b2b", cowl: "#1a1a1a", prop: 2.9
  }
};

export const PLANE_INFO: Record<PlaneModel, { name: string; unit: string; speed: number; role: Plane["role"] }> = Object.fromEntries(
  Object.entries(PLANES).map(([k, p]) => [k, { name: p.name, unit: p.unit, speed: p.speed, role: p.role }])
) as Record<PlaneModel, { name: string; unit: string; speed: number; role: Plane["role"] }>;

const PROFILES: Record<Plane["profile"], [number, number][]> = {
  inline: [[0, 0.22], [0.04, 0.62], [0.16, 0.95], [0.38, 1], [0.6, 0.78], [0.86, 0.36], [1, 0.12]],
  radial: [[0, 0.82], [0.05, 1], [0.32, 1], [0.6, 0.76], [0.86, 0.34], [1, 0.12]],
  bomber: [[0, 0.45], [0.05, 0.85], [0.15, 1], [0.55, 0.94], [0.8, 0.6], [1, 0.22]]
};

function usInsignia(cx: number, cy: number, r: number) {
  return s`<g transform="translate(${cx} ${cy}) rotate(90)"><rect x="${-r * 2}" y="${-r * 0.08}" width="${r * 4}" height="${r * 0.56}" fill="#f1f0ea" stroke="#1f2f5c" stroke-width="${r * 0.12}"/><circle r="${r}" fill="#1f2f5c"/>${star(0, 0, r * 0.9, "#f1f0ea")}</g>`;
}

/** Returns [svg, width, height]. Propeller discs carry class "prop". */
export function planeArt(model: PlaneModel, opts: { stripes?: boolean; desert?: boolean } = {}): [string, number, number] {
  const p = PLANES[model];
  const id = nextId();
  const r = rng(hash(model) ^ uid);
  const paint = opts.desert && p.desert ? p.desert.paint : p.paint;
  const camo = opts.desert && p.desert ? p.desert.camo : p.camo;
  const Lp = p.len * P;
  const nx = Lp / 2;
  const tx = -Lp / 2;
  const fw = (p.fuse * P) / 2;
  const sy = (p.span * P) / 2;
  const fy = fw * 0.85;
  const lr = nx - p.wingAt * P;
  const tr = lr - p.root * P;
  const tl = lr - p.sweep * P;
  const tt = tl - p.tip * P;
  const leX = (y: number) => lr + (tl - lr) * Math.min(1, Math.max(0, (y - fy) / (sy - fy)));
  const chord = (y: number) => p.root * P + (p.tip - p.root) * P * Math.min(1, Math.max(0, (y - fy) / (sy - fy)));

  const wing = (k: 1 | -1) => {
    if (p.tipShape === "ellipse") {
      const mid = lr - p.root * P * 0.55;
      return s`M${lr},${k * fy}C${lr},${k * sy * 0.62} ${mid + p.root * P * 0.38},${k * sy} ${mid},${k * sy}C${mid - p.root * P * 0.3},${k * sy} ${tr},${k * sy * 0.76} ${tr},${k * fy}Z`;
    }
    const rr = p.tipShape === "round" ? p.tip * P * 0.5 : p.tip * P * 0.12;
    return s`M${lr},${k * fy}L${tl},${k * (sy - rr)}Q${tl},${k * sy} ${(tl + tt) / 2},${k * sy}Q${tt},${k * sy} ${tt},${k * (sy - rr)}L${tr},${k * fy}Z`;
  };
  const ts = (p.tail.span * P) / 2;
  const tLr = tx + p.tail.root * P + 0.3 * P;
  const tTr = tLr - p.tail.root * P;
  const tTl = tLr - p.tail.root * P * 0.25;
  const tTt = tTl - p.tail.tip * P;
  const tail = (k: 1 | -1) =>
    s`M${tLr},${k * fw * 0.3}L${tTl},${k * (ts - 1)}Q${tTl},${k * ts} ${(tTl + tTt) / 2},${k * ts}Q${tTt},${k * ts} ${tTt},${k * (ts - 1)}L${tTr},${k * fw * 0.2}Z`;
  const prof = PROFILES[p.profile];
  const top: Pt[] = prof.map(([t, w]) => [nx - t * Lp, -w * fw]);
  const fuse = smooth([...top, ...top.map(([x, y]) => [x, -y] as Pt).reverse()]);
  const wings = wing(-1) + wing(1);
  const tails = tail(-1) + tail(1);

  let o =
    `<defs><clipPath id="${id}a"><path d="${wings}"/><path d="${tails}"/><path d="${fuse}"/></clipPath><clipPath id="${id}w"><path d="${wings}"/></clipPath><clipPath id="${id}f"><path d="${fuse}"/></clipPath>` +
    `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>`;

  const stroke = `stroke="${OUT}" stroke-width=".55"`;
  o += `<path d="${tails}" fill="${paint}" ${stroke}/>`;
  o += `<path d="${wings}" fill="${paint}" ${stroke}/>`;
  // Engine nacelles for multi-engine types.
  for (const ey of p.engines ?? [])
    for (const k of [-1, 1]) {
      const y = k * ey * P;
      const lx = leX(Math.abs(y));
      o += s`<rect x="${lx - 2.4 * P}" y="${y - 0.65 * P}" width="${4.2 * P}" height="${1.3 * P}" rx="${0.6 * P}" fill="${shade(paint, -0.08)}" ${stroke}/>`;
    }
  o += `<path d="${fuse}" fill="${paint}" ${stroke}/>`;

  // Camouflage, clipped to the airframe.
  if (camo) {
    let c = "";
    const n = camo.kind === "mottle" ? 26 : 9;
    for (let i = 0; i < n; i++) {
      const cx = tx + r() * Lp;
      const cy = (r() * 2 - 1) * sy;
      const rad = (camo.kind === "mottle" ? 0.5 : 1.8) * P * (0.6 + r() * 0.8);
      c += `<path d="${blob(cx, cy, rad * 1.4, rad, r)}" fill="${camo.color}"${camo.kind === "mottle" ? ` opacity=".75"` : ""}/>`;
    }
    o += `<g clip-path="url(#${id}a)">${c}</g>`;
  }
  // D-Day identification stripes: five bands round each wing and the rear fuselage.
  if (opts.stripes && (p.role !== "bomber")) {
    const band = 0.457 * P;
    let st = "";
    const y0 = fy + (sy - fy) * 0.3;
    for (const k of [-1, 1])
      for (let i = 0; i < 5; i++)
        st += s`<rect x="${tx}" y="${k > 0 ? y0 + i * band : -y0 - (i + 1) * band}" width="${Lp}" height="${band}" fill="${i % 2 ? "#141414" : "#f2f2ee"}"/>`;
    o += `<g clip-path="url(#${id}w)">${st}</g>`;
    let fs = "";
    for (let i = 0; i < 5; i++) fs += s`<rect x="${tx + p.tail.root * P + 0.8 * P + i * band}" y="${-fw}" width="${band}" height="${fw * 2}" fill="${i % 2 ? "#141414" : "#f2f2ee"}"/>`;
    o += `<g clip-path="url(#${id}f)">${fs}</g>`;
  }
  if (p.cowl) o += `<g clip-path="url(#${id}f)">${s`<rect x="${nx - 1.4 * P}" y="${-fw}" width="${1.6 * P}" height="${fw * 2}" fill="${p.cowl}"/>`}</g>`;
  if (p.shark)
    o += s`<path d="M${nx - 0.4 * P},${-fw * 0.7}l${-1.6 * P},${fw * 0.25}l${1.4 * P},${fw * 0.2}ZM${nx - 0.4 * P},${fw * 0.7}l${-1.6 * P},${-fw * 0.25}l${1.4 * P},${-fw * 0.2}Z" fill="#f1f0ea" stroke="#a3262a" stroke-width=".5"/>`;

  // Control surfaces and panel lines.
  let lines = "";
  for (const k of [-1, 1]) {
    const ya = fy + (sy - fy) * 0.55;
    const yb = sy - 1.2;
    lines += s`M${leX(ya) - chord(ya) * 0.75},${k * ya}L${leX(yb) - chord(yb) * 0.72},${k * yb}`;
    lines += s`M${tr + p.root * P * 0.25},${k * fy}L${leX(ya) - chord(ya) * 0.75},${k * ya}`;
    if (p.role !== "bomber") lines += s`M${leX(sy * 0.42)},${k * sy * 0.42}h${0.9 * P}M${leX(sy * 0.5)},${k * sy * 0.5}h${0.9 * P}`;
  }
  o += `<path d="${lines}" stroke="${OUT}" stroke-width=".4" opacity=".55"/>`;
  if (p.cannons && !opts.desert)
    for (const k of [-1, 1]) o += s`<rect x="${leX(sy * 0.4) - 1.2 * P}" y="${k * sy * 0.4 - 0.8}" width="${3.4 * P}" height="1.6" fill="${STEEL}" stroke="${OUT}" stroke-width=".4"/>`;

  // Light on the airframe.
  o += `<path d="${fuse}" fill="url(#${id}s)"/>`;
  o += s`<path d="M${nx - Lp * 0.06},${-fw * 0.3}L${tx + Lp * 0.12},${-fw * 0.12}" stroke="#fff" stroke-opacity=".18" stroke-width="${fw * 0.35}" stroke-linecap="round"/>`;

  // National markings.
  const iy = fy + (sy - fy) * 0.66;
  const ir = Math.min(chord(iy) * 0.36, 1.1 * P);
  const ix = leX(iy) - chord(iy) * 0.48;
  if (p.mark === "usstar") o += usInsignia(ix, -iy, ir);
  else
    for (const k of [-1, 1]) {
      const y = k * iy;
      if (p.mark === "roundel") o += s`<circle cx="${ix}" cy="${y}" r="${ir}" fill="#26386b"/><circle cx="${ix}" cy="${y}" r="${ir * 0.42}" fill="#a3262a"/>`;
      if (p.mark === "cross") o += balkenkreuz(ix, y, ir);
      if (p.mark === "redstar") o += star(ix, y, ir * 1.1, "#c8262b", Math.PI / 2, ` stroke="#f1f0ea" stroke-width="${n2(ir * 0.14)}"`);
      if (p.mark === "hinomaru") o += s`<circle cx="${ix}" cy="${y}" r="${ir}" fill="#b8202a"/>`;
    }

  // Canopy, fin, spinner, propellers.
  const cx = nx - p.canopy.at * P;
  const cl = (p.canopy.l * P) / 2;
  o += s`<ellipse cx="${cx}" cy="0" rx="${cl}" ry="${fw * 0.56}" fill="#8faab6" stroke="${OUT}" stroke-width=".5"/><ellipse cx="${cx + cl * 0.25}" cy="${-fw * 0.2}" rx="${cl * 0.45}" ry="${fw * 0.14}" fill="#fff" opacity=".55"/>`;
  if (!p.canopy.bubble) {
    let frames = "";
    for (let i = 1; i < (p.canopy.l > 2 ? 5 : 3); i++) frames += s`M${cx - cl + (2 * cl * i) / (p.canopy.l > 2 ? 5 : 3)},${-fw * 0.5}v${fw}`;
    o += `<path d="${frames}" stroke="${OUT}" stroke-width=".45"/>`;
  }
  o += s`<rect x="${tx - 0.1 * P}" y="-.45" width="${p.tail.root * P * 1.4}" height=".9" rx=".45" fill="${shade(paint, -0.25)}"/>`;
  if (p.engines) {
    for (const ey of p.engines)
      for (const k of [-1, 1]) {
        const lx = leX(ey * P) + 1.8 * P;
        o += s`<ellipse cx="${lx + 0.2 * P}" cy="${k * ey * P}" rx="${0.35 * P}" ry="${0.4 * P}" fill="${p.spinner}"/><ellipse class="prop" cx="${lx + 0.5 * P}" cy="${k * ey * P}" rx="${0.3 * P}" ry="${(p.prop / 2) * P}" fill="#e2e2da" opacity=".32"/>`;
      }
    o += s`<ellipse cx="${nx}" cy="0" rx="${0.6 * P}" ry="${fw * 0.5}" fill="#8faab6" opacity=".9"/>`;
  } else {
    o += s`<ellipse cx="${nx + 0.15 * P}" cy="0" rx="${0.5 * P}" ry="${fw * 0.42}" fill="${p.spinner}" stroke="${OUT}" stroke-width=".4"/>`;
    o += s`<ellipse class="prop" cx="${nx + 0.55 * P}" cy="0" rx="${0.3 * P}" ry="${(p.prop / 2) * P}" fill="#e2e2da" opacity=".32"/>`;
  }

  const hx = Math.max(nx + 1.2 * P, -tx) + 1;
  const hy = Math.max(sy, (p.prop / 2) * P) + 1;
  return [s`<svg viewBox="${-hx} ${-hy} ${hx * 2} ${hy * 2}" width="${hx * 2}" height="${hy * 2}" aria-hidden="true">${o}</svg>`, n2(hx * 2), n2(hy * 2)];
}

/* ============================================================== artillery */

export type ArtilleryModel =
  | "howitzer105"
  | "pdr25"
  | "flak88"
  | "lefh18"
  | "katyusha"
  | "ml20"
  | "nebelwerfer"
  | "sfh18"
  | "longtom"
  | "type96"
  | "spigot";

export const ARTILLERY_INFO: Record<ArtilleryModel, { name: string; damage: number; reload: number; salvo: number; direct?: boolean }> = {
  howitzer105: { name: "105 mm M2A1 howitzers", damage: 26, reload: 9, salvo: 2 },
  pdr25: { name: "QF 25-pounder gun-howitzers", damage: 24, reload: 8, salvo: 2 },
  flak88: { name: "8.8 cm Flak 18 guns", damage: 44, reload: 6, salvo: 1, direct: true },
  lefh18: { name: "10.5 cm leFH 18 howitzers", damage: 26, reload: 9, salvo: 2 },
  katyusha: { name: "BM-13 Katyusha rocket launchers", damage: 16, reload: 24, salvo: 8 },
  ml20: { name: "152 mm ML-20 gun-howitzers", damage: 36, reload: 12, salvo: 1 },
  nebelwerfer: { name: "15 cm Nebelwerfer 41 rocket launchers", damage: 18, reload: 22, salvo: 6 },
  sfh18: { name: "15 cm sFH 18 howitzers", damage: 36, reload: 12, salvo: 1 },
  longtom: { name: "155 mm M1 \"Long Tom\" guns", damage: 38, reload: 13, salvo: 1 },
  type96: { name: "Type 96 15 cm howitzers", damage: 34, reload: 12, salvo: 1 },
  spigot: { name: "Type 98 320 mm spigot mortars", damage: 50, reload: 26, salvo: 1 }
};

const GUN_PAINT: Record<ArtilleryModel, PaintName> = {
  howitzer105: "od",
  pdr25: "ukod",
  flak88: "grey",
  lefh18: "grey",
  katyusha: "soviet",
  ml20: "soviet",
  nebelwerfer: "grey",
  sfh18: "grey",
  longtom: "od",
  type96: "japan",
  spigot: "japan"
};

type Piece = {
  barrel?: { from: number; len: number; cal: number; brake?: 0 | 1 | 2 };
  trail?: { kind: "split" | "box" | "cross"; len: number; spread?: number };
  wheels?: { y: number; d: number; w: number; x?: number }[];
  shield?: number;
  platform?: number;
  crew: Pt[];
};

const PIECES: Record<Exclude<ArtilleryModel, "katyusha" | "nebelwerfer" | "spigot">, Piece> = {
  howitzer105: { barrel: { from: -0.8, len: 3.2, cal: 2.4 }, trail: { kind: "split", len: 3.4, spread: 1.5 }, wheels: [{ y: 1.0, d: 1.0, w: 0.32 }], shield: 1.05, crew: [[-1.2, 0.9], [-1.4, -0.8], [-2.6, 0.2]] },
  pdr25: { barrel: { from: -0.7, len: 3.0, cal: 2.3, brake: 1 }, trail: { kind: "box", len: 3.0 }, wheels: [{ y: 0.9, d: 1.0, w: 0.3 }], shield: 1.0, platform: 1.7, crew: [[-1.1, 0.9], [-1.3, -0.9], [-2.4, 0.5]] },
  flak88: { barrel: { from: -1.4, len: 6.0, cal: 2.6, brake: 0 }, trail: { kind: "cross", len: 3.0 }, shield: 0.9, crew: [[-0.6, 1.1], [-0.6, -1.1], [-1.9, 0.6], [-1.9, -0.6]] },
  lefh18: { barrel: { from: -0.9, len: 3.6, cal: 2.4 }, trail: { kind: "split", len: 3.6, spread: 1.6 }, wheels: [{ y: 0.95, d: 1.3, w: 0.35 }], shield: 1.05, crew: [[-1.2, 0.9], [-1.4, -0.8], [-2.6, 0.1]] },
  sfh18: { barrel: { from: -1.2, len: 5.2, cal: 2.9 }, trail: { kind: "split", len: 4.4, spread: 1.9 }, wheels: [{ y: 1.1, d: 1.4, w: 0.4 }], crew: [[-1.5, 1.0], [-1.6, -1.0], [-3.0, 0.4], [-3.0, -0.4]] },
  ml20: { barrel: { from: -1.2, len: 5.2, cal: 3.0, brake: 2 }, trail: { kind: "split", len: 4.2, spread: 1.8 }, wheels: [{ y: 1.0, d: 1.1, w: 0.3 }, { y: 1.35, d: 1.1, w: 0.3 }], shield: 1.15, crew: [[-1.4, 1.0], [-1.6, -1.0], [-3.0, 0.3]] },
  longtom: { barrel: { from: -1.5, len: 8.0, cal: 2.9 }, trail: { kind: "split", len: 6.0, spread: 2.1 }, wheels: [{ y: 1.0, d: 0.9, w: 0.3, x: -0.6 }, { y: 1.0, d: 0.9, w: 0.3, x: 0.5 }, { y: 1.35, d: 0.9, w: 0.3, x: -0.6 }, { y: 1.35, d: 0.9, w: 0.3, x: 0.5 }], crew: [[-1.8, 1.2], [-2.0, -1.2], [-3.6, 0.5], [-3.6, -0.5]] },
  type96: { barrel: { from: -1.0, len: 4.4, cal: 2.8 }, trail: { kind: "split", len: 4.0, spread: 1.7 }, wheels: [{ y: 1.0, d: 1.2, w: 0.35 }], shield: 1.0, crew: [[-1.3, 1.0], [-1.5, -0.9], [-2.8, 0.2]] }
};

function crewman(x: number, y: number, color: string) {
  return s`<ellipse cx="${x - 0.3}" cy="${y}" rx="1.3" ry="2" fill="${shade(color, -0.15)}" stroke="${OUT}" stroke-width=".35"/><circle cx="${x}" cy="${y}" r="1.25" fill="${color}" stroke="${OUT}" stroke-width=".4"/>`;
}

function pieceSvg(pc: Piece, paint: Paint) {
  const base = paint.base;
  let o = "";
  const line = (x1: number, y1: number, x2: number, y2: number, w: number) =>
    s`<path d="M${x1},${y1}L${x2},${y2}" stroke="${OUT}" stroke-width="${w + 1}" stroke-linecap="round"/><path d="M${x1},${y1}L${x2},${y2}" stroke="${base}" stroke-width="${w}" stroke-linecap="round"/>`;
  if (pc.platform) o += s`<circle r="${pc.platform * S}" fill="${shade(base, -0.25)}" opacity=".6" stroke="${OUT}" stroke-width=".5"/>`;
  if (pc.trail?.kind === "split") {
    const L = pc.trail.len * S;
    const sp = (pc.trail.spread ?? 1.5) * S;
    o += line(-0.4 * S, -0.35 * S, -L, -sp, 1.8) + line(-0.4 * S, 0.35 * S, -L, sp, 1.8);
    o += s`<rect x="${-L - 1}" y="${-sp - 1.6}" width="2" height="3.2" fill="${STEEL}"/><rect x="${-L - 1}" y="${sp - 1.6}" width="2" height="3.2" fill="${STEEL}"/>`;
  } else if (pc.trail?.kind === "box") {
    const L = pc.trail.len * S;
    o += s`<rect x="${-L}" y="${-0.3 * S}" width="${L}" height="${0.6 * S}" rx="1" fill="${base}" stroke="${OUT}" stroke-width=".55"/><rect x="${-L * 0.7}" y="${-0.15 * S}" width="${L * 0.45}" height="${0.3 * S}" fill="${shade(base, -0.3)}"/><rect x="${-L - 1.2}" y="-2" width="2" height="4" fill="${STEEL}"/>`;
  } else if (pc.trail?.kind === "cross") {
    const L = pc.trail.len * S;
    o += line(-L, 0, L * 0.6, 0, 2.2) + line(0, -L, 0, L, 2.2);
    for (const [x, y] of [[-L, 0], [L * 0.6, 0], [0, -L], [0, L]] as Pt[]) o += s`<circle cx="${x}" cy="${y}" r="1.4" fill="${STEEL}"/>`;
    o += s`<circle r="${0.75 * S}" fill="${shade(base, -0.08)}" stroke="${OUT}" stroke-width=".55"/>`;
  }
  for (const wh of pc.wheels ?? [])
    for (const k of [-1, 1])
      o += s`<rect x="${(wh.x ?? 0) * S - (wh.d * S) / 2}" y="${k * wh.y * S - (wh.w * S) / 2}" width="${wh.d * S}" height="${wh.w * S}" rx="${(wh.w * S) / 2}" fill="#1d1e19" stroke="${OUT}" stroke-width=".4"/>`;
  if (pc.wheels?.length) o += s`<rect x="-1" y="${-(pc.wheels[0].y - 0.1) * S}" width="2" height="${(pc.wheels[0].y - 0.1) * 2 * S}" fill="${shade(base, -0.2)}"/>`;
  if (pc.barrel) {
    const b = pc.barrel;
    o += barrel(b.from * S, (b.from + b.len) * S, b.cal, b.brake);
    o += s`<rect x="${b.from * S - 0.4}" y="${-b.cal * 0.9}" width="${1.3 * S}" height="${b.cal * 1.8}" rx=".8" fill="${shade(base, -0.05)}" stroke="${OUT}" stroke-width=".5"/>`;
  }
  if (pc.shield) {
    const h = pc.shield * S;
    o += s`<path d="M${0.35 * S},${-h}Q${0.75 * S},0 ${0.35 * S},${h}" fill="none" stroke="${OUT}" stroke-width="2.6"/><path d="M${0.35 * S},${-h}Q${0.75 * S},0 ${0.35 * S},${h}" fill="none" stroke="${base}" stroke-width="1.6"/>`;
  }
  for (const [x, y] of pc.crew) o += crewman(x * S, y * S, paint.crew);
  return o;
}

function rocketTruck(paint: Paint) {
  const base = paint.base;
  const L = 6.4 * S;
  const W = 2.2 * S;
  let o = "";
  for (const x of [1.9, -0.9, -2.2])
    for (const k of [-1, 1]) o += s`<rect x="${x * S - 0.5 * S}" y="${k * (W / 2) - 1.4}" width="${1.0 * S}" height="2.8" rx="1.2" fill="#1d1e19"/>`;
  o += s`<rect x="${-L / 2}" y="${-W / 2 + 0.8}" width="${L * 0.62}" height="${W - 1.6}" rx="1" fill="${shade(base, -0.12)}" stroke="${OUT}" stroke-width=".6"/>`;
  o += s`<path d="M${L * 0.12},${-W / 2 + 0.6}H${L * 0.38}Q${L / 2},${-W / 2 + 0.6} ${L / 2},${-W * 0.3}V${W * 0.3}Q${L / 2},${W / 2 - 0.6} ${L * 0.38},${W / 2 - 0.6}H${L * 0.12}Z" fill="${base}" stroke="${OUT}" stroke-width=".6"/>`;
  o += s`<rect x="${L * 0.13}" y="${-W / 2 + 1.2}" width="${0.9 * S}" height="${W - 2.4}" rx=".6" fill="#7e98a3" opacity=".85"/>`;
  let rails = "";
  for (let i = 0; i < 8; i++) {
    const y = -W / 2 + 1.6 + (i * (W - 3.2)) / 7;
    rails += s`<rect x="${-L / 2 - 0.6}" y="${y - 0.55}" width="${4.8 * S}" height="1.1" fill="#8d8f86" stroke="${OUT}" stroke-width=".3"/><rect x="${-L / 2 + 0.8 * S}" y="${y - 0.75}" width="${1.4 * S}" height="1.5" rx=".7" fill="#5d6348"/>`;
  }
  o += rails;
  return o;
}

function rocketLauncher(paint: Paint) {
  const base = paint.base;
  let o = s`<path d="M${-0.3 * S},${-0.3 * S}L${-2.2 * S},${-0.9 * S}M${-0.3 * S},${0.3 * S}L${-2.2 * S},${0.9 * S}" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/><path d="M${-0.3 * S},${-0.3 * S}L${-2.2 * S},${-0.9 * S}M${-0.3 * S},${0.3 * S}L${-2.2 * S},${0.9 * S}" stroke="${base}" stroke-width="1.4" stroke-linecap="round"/>`;
  for (const k of [-1, 1]) o += s`<rect x="${-0.45 * S}" y="${k * 0.78 * S - 1.3}" width="${0.9 * S}" height="2.6" rx="1.2" fill="#1d1e19"/>`;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const y = Math.sin(a) * 0.28 * S;
    const x = Math.cos(a) * 0.12 * S;
    o += s`<rect x="${x - 0.5 * S}" y="${y - 0.12 * S}" width="${1.3 * S}" height="${0.24 * S}" rx=".6" fill="${shade(base, -0.05 - (i % 2) * 0.08)}" stroke="${OUT}" stroke-width=".4"/>`;
  }
  o += crewman(-1.2 * S, 0.9 * S, paint.crew);
  return o;
}

function spigotMortar(paint: Paint) {
  let o = s`<rect x="${-0.8 * S}" y="${-0.8 * S}" width="${1.6 * S}" height="${1.6 * S}" fill="#6b5236" stroke="${OUT}" stroke-width=".5"/>`;
  o += s`<path d="M${-0.8 * S},${-0.27 * S}H${0.8 * S}M${-0.8 * S},${0.27 * S}H${0.8 * S}" stroke="#4b3826" stroke-width=".4"/>`;
  o += s`<rect x="${-0.55 * S}" y="${-0.16 * S}" width="${1.7 * S}" height="${0.32 * S}" rx="${0.16 * S}" fill="#3f3a2c" stroke="${OUT}" stroke-width=".5"/>`;
  o += s`<path d="M${-0.55 * S},${-0.32 * S}L${-0.3 * S},0L${-0.55 * S},${0.32 * S}" fill="none" stroke="#3f3a2c" stroke-width="1"/>`;
  o += crewman(-1.2 * S, 0.8 * S, paint.crew) + crewman(-1.3 * S, -0.7 * S, paint.crew);
  return o;
}

/**
 * A battery of two pieces in a sandbagged emplacement. Returns [svg, size].
 * The guns sit in a <g class="turret"> the simulation turns toward the target.
 */
export function gunArt(model: ArtilleryModel, opts: { winter?: boolean; desert?: boolean } = {}): [string, number] {
  const pname = GUN_PAINT[model];
  let paint: Paint = PAINT[opts.desert ? (DESERT[pname] ?? pname) : pname];
  if (opts.winter) paint = winterOf(paint);
  const r = rng(hash(model) ^ uid++);
  const one =
    model === "katyusha" ? rocketTruck(paint) : model === "nebelwerfer" ? rocketLauncher(paint) : model === "spigot" ? spigotMortar(paint) : pieceSvg(PIECES[model], paint);
  const gap = model === "katyusha" ? 3.4 * S : model === "longtom" || model === "flak88" ? 4.4 * S : model === "nebelwerfer" || model === "spigot" ? 2.4 * S : 3.6 * S;
  const R = gap + (model === "longtom" ? 3.4 * S : model === "katyusha" ? 3 * S : 2.4 * S);
  // Sandbag ring.
  const bag = opts.desert ? "#c7b183" : opts.winter ? "#dad8cc" : "#9c8a5e";
  let ring = "";
  const n = Math.round((Math.PI * 2 * R) / 5.2);
  for (let i = 0; i < n; i++) {
    if (i % 11 === 5) continue; // gaps for the ammunition parties
    const a = (i / n) * Math.PI * 2;
    ring += s`<rect x="-2.5" y="-1.6" width="5" height="3.2" rx="1.4" transform="translate(${Math.cos(a) * R} ${Math.sin(a) * R}) rotate(${(a * 180) / Math.PI + 90 + (r() - 0.5) * 14})" fill="${shade(bag, (r() - 0.5) * 0.18)}" stroke="${OUT}" stroke-width=".35"/>`;
  }
  // Ready ammunition and a scrape of churned earth.
  const earth = s`<circle r="${R - 2}" fill="#000" opacity=".1"/>`;
  let ammo = "";
  for (let i = 0; i < 6; i++) ammo += s`<rect x="${-R * 0.55 + (i % 3) * 2.2}" y="${R * 0.62 + Math.floor(i / 3) * 1.6}" width="2" height="1.3" fill="#5a4d32" stroke="${OUT}" stroke-width=".3"/>`;
  const guns = `<g transform="translate(0 ${n2(-gap / 2)})">${one}</g><g transform="translate(0 ${n2(gap / 2)})">${one}</g>`;
  const size = n2((R + 3) * 2);
  return [
    s`<svg viewBox="${-size / 2} ${-size / 2} ${size} ${size}" width="${size}" height="${size}" overflow="visible" aria-hidden="true">${earth}${ring}${ammo}<g class="turret">${guns}</g></svg>`,
    size
  ];
}

/* ============================================================== shipping */

export type ShipModel = "battleship" | "cruiser" | "destroyer" | "lcvp" | "lvt";
export type VesselModel = "torpedoboat" | "sboat" | "uboat" | "isub" | "mtb";

export const VESSEL_INFO: Record<VesselModel, { name: string; hp: number; speed: number; range: number; submarine?: boolean }> = {
  torpedoboat: { name: "Torpedo boat", hp: 90, speed: 0.012, range: 0.3 },
  sboat: { name: "S-boat", hp: 45, speed: 0.022, range: 0.22 },
  uboat: { name: "U-boat", hp: 70, speed: 0.006, range: 0.26, submarine: true },
  isub: { name: "Submarine", hp: 80, speed: 0.006, range: 0.26, submarine: true },
  mtb: { name: "Motor torpedo boat", hp: 40, speed: 0.024, range: 0.2 }
};

/** Enemy-of-the-fleet craft: torpedo boats, S-boats, U-boats, I-boats and MTBs, bow to +x. Returns [svg, width, height]. */
export function vesselArt(model: VesselModel): [string, number, number] {
  const box = (L: number, B: number, body: string) =>
    [s`<svg viewBox="${-L - 3} ${-B - 3} ${L * 2 + 6} ${B * 2 + 6}" width="${L * 2 + 6}" height="${B * 2 + 6}" overflow="visible" aria-hidden="true">${body}</svg>`, L * 2 + 6, B * 2 + 6] as [string, number, number];
  const hull = (L: number, B: number, bow = 0.45) =>
    s`M${L},0 Q${L - L * bow * 0.4},${-B} ${L - L * bow},${-B} L${-L + 3},${-B} Q${-L},${-B + 0.6} ${-L},0 Q${-L},${B - 0.6} ${-L + 3},${B} L${L - L * bow},${B} Q${L - L * bow * 0.4},${B} ${L},0 Z`;
  const tube = (x: number, y: number, len: number, a = 0) => s`<rect x="${x}" y="${y - 0.55}" width="${len}" height="1.1" rx=".5" transform="rotate(${a} ${x} ${y})" fill="#3a4044" stroke="${OUT}" stroke-width=".25"/>`;
  if (model === "torpedoboat") {
    const L = 22, B = 3.2;
    let o = s`<path d="${hull(L, B)}" fill="#7d8589" stroke="${OUT}" stroke-width=".6"/><path d="${hull(L, B)}" transform="scale(.96 .78)" fill="#8f8a7a"/>`;
    o += s`<rect x="${-L * 0.05}" y="${-B * 0.5}" width="${L * 0.32}" height="${B}" rx="1" fill="#a3aaad" stroke="${OUT}" stroke-width=".4"/>`;
    o += s`<ellipse cx="${-L * 0.18}" cy="0" rx="1.8" ry="1.3" fill="#1b1b1b" stroke="#4b5256" stroke-width=".5"/>`;
    o += s`<circle cx="${L * 0.55}" cy="0" r="1.4" fill="#5f686e" stroke="${OUT}" stroke-width=".35"/>${tube(L * 0.55, 0, 4.5)}`;
    o += s`<circle cx="${-L * 0.7}" cy="0" r="1.4" fill="#5f686e" stroke="${OUT}" stroke-width=".35"/>${tube(-L * 0.7 - 4.5, 0, 4.5)}`;
    o += tube(-L * 0.42, -0.9, 5, 0) + tube(-L * 0.42, 0.9, 5, 0) + tube(-L * 0.42, -0.0, 5, 0);
    o += s`<rect x="${-L * 0.88}" y="-.6" width="3" height="1.2" fill="#b0262a"/><rect x="${-L * 0.88}" y="-.6" width="1" height="1.2" fill="#fff"/>`;
    return box(L, B, o);
  }
  if (model === "sboat" || model === "mtb") {
    const L = model === "sboat" ? 12 : 9, B = model === "sboat" ? 2.1 : 1.9;
    const grey = model === "sboat" ? "#8d9599" : "#7b8a8f";
    let o = s`<path d="${hull(L, B, 0.5)}" fill="${grey}" stroke="${OUT}" stroke-width=".5"/>`;
    o += s`<rect x="${-L * 0.1}" y="${-B * 0.55}" width="${L * 0.34}" height="${B * 1.1}" rx=".8" fill="${shade(grey, 0.12)}" stroke="${OUT}" stroke-width=".35"/>`;
    // Torpedo tubes in the bow (S-boat) or on the deck either side (MTB).
    if (model === "sboat") o += tube(L * 0.25, -1, L * 0.55) + tube(L * 0.25, 1, L * 0.55);
    else o += tube(-L * 0.6, -1.3, L * 0.5) + tube(-L * 0.6, 1.3, L * 0.5);
    o += s`<circle cx="${-L * 0.55}" cy="0" r=".9" fill="#4a5257"/>`;
    o += s`<path d="M${-L},${-B * 0.6}L${-L - 4},${-B * 1.2}M${-L},${B * 0.6}L${-L - 4},${B * 1.2}" stroke="#fff" stroke-width=".7" opacity=".55"/>`;
    return box(L, B, o);
  }
  // Submarines: a slim hull awash, the conning tower, and a feather of wake at the periscope.
  const L = model === "isub" ? 19 : 16, B = 1.7;
  const grey = model === "isub" ? "#3f4548" : "#6f787c";
  let o = s`<path d="M${L},0 Q${L * 0.6},${-B} 0,${-B} Q${-L * 0.7},${-B} ${-L},0 Q${-L * 0.7},${B} 0,${B} Q${L * 0.6},${B} ${L},0Z" fill="${grey}" stroke="${OUT}" stroke-width=".5"/>`;
  o += s`<path d="M${-L * 0.7},0 H${L * 0.7}" stroke="${shade(grey, 0.18)}" stroke-width=".6"/>`;
  o += s`<rect x="${-L * 0.12}" y="${-B * 0.7}" width="${L * 0.24}" height="${B * 1.4}" rx="${B * 0.7}" fill="${shade(grey, -0.12)}" stroke="${OUT}" stroke-width=".4"/>`;
  o += s`<circle cx="${L * 0.04}" cy="0" r=".55" fill="#111"/>`;
  if (model === "isub") o += s`<rect x="${-L * 0.75}" y="-.9" width="${L * 0.4}" height="1.8" rx=".9" fill="#2a2f31" stroke="${OUT}" stroke-width=".3"/>`; // a kaiten on deck
  return box(L, B, o);
}

/* ============================================================= logistics */

export type TruckModel = "cckw" | "bedford" | "opelblitz" | "zis5" | "studebaker" | "dukw";

export const TRUCK_INFO: Record<TruckModel, { name: string; paint: PaintName; L: number; W: number }> = {
  cckw: { name: "GMC CCKW 2½-ton truck", paint: "od", L: 6.9, W: 2.24 },
  bedford: { name: "Bedford QL 3-ton lorry", paint: "ukod", L: 6.0, W: 2.26 },
  opelblitz: { name: "Opel Blitz 3-ton truck", paint: "grey", L: 6.0, W: 2.26 },
  zis5: { name: "ZiS-5 truck", paint: "soviet", L: 6.06, W: 2.24 },
  studebaker: { name: "Studebaker US6 truck", paint: "soviet", L: 6.2, W: 2.24 },
  dukw: { name: "DUKW amphibious truck", paint: "od", L: 9.4, W: 2.5 }
};

/** A supply truck seen from above, bonnet to +x. Returns [svg, width, height]. */
export function truckArt(model: TruckModel, opts: { winter?: boolean; desert?: boolean } = {}): [string, number, number] {
  const info = TRUCK_INFO[model];
  let paint: Paint = PAINT[opts.desert ? (DESERT[info.paint] ?? info.paint) : info.paint];
  if (opts.winter) paint = winterOf(paint);
  const base = paint.base;
  const L = info.L * S * 0.8;
  const W = info.W * S * 0.8;
  let o = "";
  if (model === "dukw") {
    o += s`<path d="M${L / 2},0 Q${L / 2 - 4},${-W / 2} ${L / 2 - 10},${-W / 2} L${-L / 2 + 2},${-W / 2} Q${-L / 2},${-W / 2} ${-L / 2},${-W / 2 + 2} L${-L / 2},${W / 2 - 2} Q${-L / 2},${W / 2} ${-L / 2 + 2},${W / 2} L${L / 2 - 10},${W / 2} Q${L / 2 - 4},${W / 2} ${L / 2},0Z" fill="${base}" stroke="${OUT}" stroke-width=".7"/>`;
    o += s`<rect x="${-L * 0.38}" y="${-W * 0.36}" width="${L * 0.5}" height="${W * 0.72}" rx="1" fill="${shade(base, -0.25)}"/>`;
    for (let i = 0; i < 6; i++) o += s`<rect x="${-L * 0.34 + (i % 3) * 7}" y="${(i < 3 ? -1 : 1) * W * 0.16 - 2}" width="5.5" height="4" fill="#6b5a3a" stroke="${OUT}" stroke-width=".3"/>`;
    o += s`<rect x="${L * 0.14}" y="${-W * 0.4}" width="${L * 0.1}" height="${W * 0.8}" rx="1" fill="${shade(base, 0.1)}" stroke="${OUT}" stroke-width=".4"/>`;
    o += star(L * 0.3, 0, 2.6, "#e9e6d6");
  } else {
    const wheel = (x: number) => s`<rect x="${x - 3.4}" y="${-W / 2 - 1}" width="6.8" height="2.4" rx="1" fill="#1d1e19"/><rect x="${x - 3.4}" y="${W / 2 - 1.4}" width="6.8" height="2.4" rx="1" fill="#1d1e19"/>`;
    o += wheel(L * 0.36) + wheel(-L * 0.12) + wheel(-L * 0.32);
    // Canvas tilt over the cargo bed, with its hoops.
    const tilt = opts.winter ? "#d9d7cc" : opts.desert ? "#bba77a" : shade(base, 0.14);
    o += s`<rect x="${-L / 2}" y="${-W / 2}" width="${L * 0.64}" height="${W}" rx="1.6" fill="${tilt}" stroke="${OUT}" stroke-width=".7"/>`;
    let hoops = "";
    for (let i = 1; i < 5; i++) hoops += s`M${-L / 2 + (L * 0.64 * i) / 5},${-W / 2 + 0.6}V${W / 2 - 0.6}`;
    o += s`<path d="${hoops}" stroke="#000" stroke-opacity=".22" stroke-width=".7"/>`;
    // Cab and bonnet.
    o += s`<rect x="${L * 0.15}" y="${-W / 2 + 0.6}" width="${L * 0.15}" height="${W - 1.2}" rx="1.2" fill="${base}" stroke="${OUT}" stroke-width=".6"/>`;
    o += s`<rect x="${L * 0.29}" y="${-W / 2 + 1.2}" width="1.4" height="${W - 2.4}" fill="#7e98a3" opacity=".85"/>`;
    o += s`<path d="M${L * 0.31},${-W * 0.36}H${L / 2 - 1.5}Q${L / 2},${-W * 0.36} ${L / 2},${-W * 0.2}V${W * 0.2}Q${L / 2},${W * 0.36} ${L / 2 - 1.5},${W * 0.36}H${L * 0.31}Z" fill="${shade(base, -0.06)}" stroke="${OUT}" stroke-width=".6"/>`;
    o += s`<path d="M${L * 0.33},0H${L / 2 - 2}" stroke="#000" stroke-opacity=".25" stroke-width=".6"/>`;
    if (model === "cckw") o += star(L * 0.22, 0, 2.6, "#e9e6d6");
    if (model === "opelblitz") o += balkenkreuz(-L * 0.18, 0, 2.6);
    if (model === "zis5" || model === "studebaker") o += star(-L * 0.18, 0, 2.6, "#b23a2c");
  }
  const w = n2(L + 4);
  const h = n2(W + 4);
  return [s`<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${w}" height="${h}" overflow="visible" aria-hidden="true">${o}</svg>`, w, h];
}

/** A Willys jeep from above: plain (US markings, also used by Operation Greif) or SAS (twin Vickers K, jerrycans). */
export function jeepArt(kind: "us" | "sas", opts: { winter?: boolean; desert?: boolean } = {}): [string, number, number] {
  let base = kind === "sas" ? "#c9b48a" : opts.desert ? "#b9a678" : PAINT.od.base;
  if (opts.winter && kind !== "sas") base = winterOf(PAINT.od).base;
  const L = 3.36 * S * 0.8;
  const W = 1.58 * S * 0.8;
  let o = "";
  for (const x of [L * 0.3, -L * 0.3]) o += s`<rect x="${x - 2.4}" y="${-W / 2 - 0.8}" width="4.8" height="2" rx=".9" fill="#1d1e19"/><rect x="${x - 2.4}" y="${W / 2 - 1.2}" width="4.8" height="2" rx=".9" fill="#1d1e19"/>`;
  o += s`<rect x="${-L / 2}" y="${-W / 2 + 0.6}" width="${L}" height="${W - 1.2}" rx="1.6" fill="${base}" stroke="${OUT}" stroke-width=".6"/>`;
  o += s`<rect x="${L * 0.08}" y="${-W / 2 + 0.8}" width="1.2" height="${W - 1.6}" fill="#56584c"/>`;
  o += s`<rect x="${-L * 0.36}" y="${-W * 0.34}" width="${L * 0.4}" height="${W * 0.68}" rx="1" fill="${shade(base, -0.22)}"/>`;
  o += s`<circle cx="${-L * 0.05}" cy="${-W * 0.16}" r="1.5" fill="#4f5332"/><circle cx="${-L * 0.05}" cy="${W * 0.16}" r="1.5" fill="#4f5332"/>`;
  if (kind === "sas") {
    o += s`<path d="M${L * 0.02},${-W * 0.24}H${L * 0.44}M${L * 0.02},${W * 0.24}H${L * 0.44}M${-L * 0.24},0H${L * 0.05}" stroke="#2b2c26" stroke-width="1.1"/>`;
    o += s`<circle cx="${L * 0.05}" cy="${-W * 0.24}" r="1.1" fill="#3a3b33"/><circle cx="${L * 0.05}" cy="${W * 0.24}" r="1.1" fill="#3a3b33"/>`;
    for (let i = 0; i < 4; i++) o += s`<rect x="${-L / 2 - 1.8}" y="${-W / 2 + 1 + i * 2.2}" width="2.2" height="1.9" fill="#55603a" stroke="${OUT}" stroke-width=".25"/>`;
    o += s`<rect x="${-L * 0.4}" y="${-W / 2 - 0.4}" width="${L * 0.7}" height="1" fill="#7b6a48"/>`;
  } else {
    o += star(L * 0.3, 0, 2.3, "#e9e6d6");
  }
  const w = n2(L + 6);
  const h = n2(W + 4);
  return [s`<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${w}" height="${h}" overflow="visible" aria-hidden="true">${o}</svg>`, w, h];
}

/** The cars of a freight train, locomotive first, each [svg, length px]; drawn at 3 px a metre. */
export function trainArt(nation: "de" | "uk" | "us" | "su"): [string, number][] {
  const M = 3;
  const W = 3 * M;
  const car = (len: number, body: string): [string, number] => {
    const L = len * M;
    return [s`<svg viewBox="${-L / 2 - 1} ${-W / 2 - 1} ${L + 2} ${W + 2}" width="${n2(L + 2)}" height="${W + 2}" overflow="visible" aria-hidden="true">${body}</svg>`, n2(L + 2)];
  };
  const L1 = 13 * M;
  let loco = s`<rect x="${-L1 / 2}" y="${-W / 2}" width="${L1}" height="${W}" rx="1" fill="#1c1d1b" stroke="${OUT}" stroke-width=".5"/>`;
  loco += s`<rect x="${-L1 / 2 + 1}" y="${-W * 0.32}" width="${L1 * 0.72}" height="${W * 0.64}" rx="${W * 0.32}" fill="#2c2e2b"/>`;
  loco += s`<path d="M${-L1 / 2 + 2},${-W * 0.18}H${L1 * 0.2}" stroke="#5a5d58" stroke-width=".8"/>`;
  loco += s`<circle cx="${L1 * 0.32}" cy="0" r="1.6" fill="#0c0c0c"/><circle cx="${L1 * 0.05}" cy="0" r="1.3" fill="#3a3c38"/>`;
  loco += s`<rect x="${-L1 / 2}" y="${-W / 2}" width="${L1 * 0.24}" height="${W}" fill="#262826" stroke="${OUT}" stroke-width=".5"/>`;
  loco += s`<rect x="${L1 / 2 - 1.2}" y="${-W / 2 - 0.6}" width="1.2" height="${W + 1.2}" fill="${nation === "su" ? "#b23a2c" : "#a11d1d"}"/>`;
  const L2 = 7 * M;
  let tender = s`<rect x="${-L2 / 2}" y="${-W / 2}" width="${L2}" height="${W}" rx="1" fill="#1c1d1b" stroke="${OUT}" stroke-width=".5"/>`;
  tender += s`<rect x="${-L2 / 2 + 1.5}" y="${-W / 2 + 1.5}" width="${L2 - 3}" height="${W - 3}" fill="#0e0e0d"/>`;
  for (let i = 0; i < 10; i++) tender += s`<circle cx="${-L2 / 2 + 3 + (i % 5) * 3.6}" cy="${i < 5 ? -1.5 : 1.5}" r=".9" fill="#2a2a28"/>`;
  const wagonRed = nation === "su" ? "#5c4a32" : "#6e3b2a";
  const L3 = 9 * M;
  let box = s`<rect x="${-L3 / 2}" y="${-W / 2}" width="${L3}" height="${W}" rx=".6" fill="${wagonRed}" stroke="${OUT}" stroke-width=".5"/>`;
  let ribs = "";
  for (let i = 1; i < 9; i++) ribs += s`M${-L3 / 2 + (L3 * i) / 9},${-W / 2}V${W / 2}`;
  box += s`<path d="${ribs}" stroke="#000" stroke-opacity=".25" stroke-width=".5"/>`;
  // Flat car with a tank under a tarpaulin.
  const L4 = 10 * M;
  let flat = s`<rect x="${-L4 / 2}" y="${-W / 2}" width="${L4}" height="${W}" rx=".4" fill="#3d3a33" stroke="${OUT}" stroke-width=".5"/>`;
  flat += s`<rect x="${-L4 * 0.32}" y="${-W * 0.42}" width="${L4 * 0.64}" height="${W * 0.84}" rx="2" fill="${nation === "de" ? "#6b6f68" : nation === "su" ? "#4f5b30" : "#4d5428"}" stroke="${OUT}" stroke-width=".4"/>`;
  flat += s`<path d="M${-L4 * 0.3},0H${L4 * 0.3}" stroke="#000" stroke-opacity=".25" stroke-width=".6"/>`;
  // Tank wagon for fuel.
  let tank = s`<rect x="${-L3 / 2}" y="${-W / 2 + 0.5}" width="${L3}" height="${W - 1}" rx="${(W - 1) / 2}" fill="#4a4d4b" stroke="${OUT}" stroke-width=".5"/>`;
  tank += s`<path d="M${-L3 / 2 + 2},${-W * 0.2}H${L3 / 2 - 2}" stroke="#7a7e7b" stroke-width=".7"/><circle cx="0" cy="0" r="1.3" fill="#2e302f"/>`;
  return [car(13, loco), car(7, tender), car(9, box), car(10, flat), car(9, tank), car(9, box)];
}



/** Returns [svg, width, height]. */
export function shipArt(model: ShipModel): [string, number, number] {
  if (model === "lcvp") {
    let troops = "";
    for (let i = 0; i < 12; i++) troops += s`<circle cx="${-3.4 + (i % 6) * 1.25}" cy="${i < 6 ? -0.9 : 0.9}" r=".55" fill="#4f5332"/>`;
    return [
      `<svg viewBox="-8 -4 16 8" width="16" height="8" aria-hidden="true"><path d="M-7,-3.2 L4.6,-3.2 L6.6,-2.4 L6.6,2.4 L4.6,3.2 L-7,3.2 Q-7.6,0 -7,-3.2Z" fill="#6b7a6e" stroke="${OUT}" stroke-width=".5"/><rect x="-5" y="-2.2" width="9.4" height="4.4" fill="#3e4a42"/>${troops}<rect x="-6.6" y="-1" width="1.4" height="2" fill="#2c3530"/><rect x="5.2" y="-2.6" width="1" height="5.2" fill="#55635a"/></svg>`,
      16,
      8
    ];
  }
  if (model === "lvt") {
    let troops = "";
    for (let i = 0; i < 10; i++) troops += s`<circle cx="${-3.3 + (i % 5) * 1.4}" cy="${i < 5 ? -0.9 : 0.9}" r=".6" fill="#4f5332"/>`;
    return [
      `<svg viewBox="-9 -5 18 10" width="18" height="10" aria-hidden="true">${trackRun(-8.2, 8.2, -4.6, 2.2)}${trackRun(-8.2, 8.2, 2.4, 2.2)}<path d="M-7.6,-2.6 L6.4,-2.6 L8.4,-1.2 L8.4,1.2 L6.4,2.6 L-7.6,2.6Z" fill="#55582f" stroke="${OUT}" stroke-width=".5"/><rect x="-5.2" y="-2" width="9" height="4" fill="#2f3220"/>${troops}<rect x="-7.4" y="-1.8" width="1.6" height="3.6" fill="#45482a" stroke="${OUT}" stroke-width=".3"/></svg>`,
      18,
      10
    ];
  }
  const big = model === "battleship";
  const L = big ? 54 : model === "cruiser" ? 42 : 30;
  const B = big ? 8.6 : model === "cruiser" ? 6.4 : 4.2;
  const hullD = s`M${L},0 Q${L - 9},${-B} ${L - 22},${-B} L${-L + 5},${-B} Q${-L},${-B + 1} ${-L},0 Q${-L},${B - 1} ${-L + 5},${B} L${L - 22},${B} Q${L - 9},${B} ${L},0 Z`;
  const deck = big ? "#8a8473" : "#7e8077";
  const grey = "#6c767c";
  const turret = (x: number, aft: boolean, guns: number, rad: number, len: number) => {
    const dir = aft ? -1 : 1;
    let b = "";
    for (let i = 0; i < guns; i++) {
      const y = (i - (guns - 1) / 2) * rad * 0.55;
      b += s`<rect x="${aft ? -len : 0}" y="${y - 0.45}" width="${len}" height=".9" fill="#3a4044"/>`;
    }
    return s`<g transform="translate(${x} 0)">${b}<path d="M${dir * rad},${-rad * 0.75}Q${dir * rad * 1.35},0 ${dir * rad},${rad * 0.75}L${-dir * rad * 0.9},${rad * 0.85}L${-dir * rad * 0.9},${-rad * 0.85}Z" fill="#5f686e" stroke="${OUT}" stroke-width=".5"/></g>`;
  };
  let o = `<path d="${hullD}" fill="${grey}" stroke="${OUT}" stroke-width=".7"/>`;
  o += `<path d="${hullD}" transform="scale(.97 .82)" fill="${deck}"/>`;
  let planks = "";
  for (let y = -B * 0.7; y <= B * 0.7; y += 1.1) planks += s`M${-L + 6},${y}H${L - 16}`;
  o += `<path d="${planks}" stroke="#000" stroke-opacity=".1" stroke-width=".35"/>`;
  if (big) {
    o += turret(L * 0.6, false, 2, 3.6, 12) + turret(L * 0.42, false, 2, 3.6, 12) + turret(-L * 0.46, true, 2, 3.6, 12) + turret(-L * 0.64, true, 2, 3.6, 12);
    o += s`<rect x="${-L * 0.3}" y="${-B * 0.55}" width="${L * 0.58}" height="${B * 1.1}" rx="1.5" fill="#79838a" stroke="${OUT}" stroke-width=".5"/>`;
    o += s`<rect x="${L * 0.12}" y="${-B * 0.4}" width="${L * 0.14}" height="${B * 0.8}" rx="1" fill="#8b959b" stroke="${OUT}" stroke-width=".45"/>`;
    o += s`<ellipse cx="${-L * 0.04}" cy="0" rx="3.6" ry="2.6" fill="#3a4044" stroke="${OUT}" stroke-width=".45"/><ellipse cx="${-L * 0.04}" cy="0" rx="2.4" ry="1.6" fill="#151515"/>`;
    o += s`<circle cx="${L * 0.08}" cy="0" r="1.3" fill="#4a5257"/><path d="M${L * 0.08},0L${L * 0.02},-2.4M${L * 0.08},0L${L * 0.02},2.4" stroke="#4a5257" stroke-width=".7"/>`;
    for (const x of [-0.22, 0.0, 0.2]) for (const k of [-1, 1]) o += s`<circle cx="${L * x}" cy="${k * B * 0.72}" r="1.4" fill="#5f686e" stroke="${OUT}" stroke-width=".35"/>`;
    o += s`<rect x="${-L * 0.2}" y="${B * 0.15}" width="5" height="2" rx="1" fill="#c9c6b8"/><rect x="${-L * 0.2}" y="${-B * 0.15 - 2}" width="5" height="2" rx="1" fill="#c9c6b8"/>`;
  } else if (model === "cruiser") {
    o += turret(L * 0.58, false, 3, 2.8, 9) + turret(L * 0.4, false, 3, 2.8, 9) + turret(-L * 0.42, true, 3, 2.8, 9) + turret(-L * 0.6, true, 3, 2.8, 9);
    o += s`<rect x="${-L * 0.28}" y="${-B * 0.52}" width="${L * 0.54}" height="${B * 1.04}" rx="1.2" fill="#79838a" stroke="${OUT}" stroke-width=".5"/>`;
    o += s`<ellipse cx="${L * 0.02}" cy="0" rx="2.6" ry="1.9" fill="#151515" stroke="#3a4044" stroke-width=".8"/><ellipse cx="${-L * 0.16}" cy="0" rx="2.6" ry="1.9" fill="#151515" stroke="#3a4044" stroke-width=".8"/>`;
    o += s`<rect x="${L * 0.12}" y="${-B * 0.36}" width="${L * 0.1}" height="${B * 0.72}" rx="1" fill="#8b959b"/>`;
  } else {
    o += turret(L * 0.56, false, 2, 1.9, 6) + turret(L * 0.38, false, 2, 1.9, 6) + turret(-L * 0.6, true, 2, 1.9, 6);
    o += s`<rect x="${-L * 0.18}" y="${-B * 0.5}" width="${L * 0.48}" height="${B}" rx="1" fill="#79838a" stroke="${OUT}" stroke-width=".45"/>`;
    o += s`<ellipse cx="${L * 0.02}" cy="0" rx="1.9" ry="1.3" fill="#151515"/><ellipse cx="${-L * 0.12}" cy="0" rx="1.9" ry="1.3" fill="#151515"/>`;
    o += s`<rect x="${-L * 0.4}" y="-1" width="7" height="2" fill="#3a4044"/>`;
  }
  return [s`<svg viewBox="${-L - 2} ${-B - 2} ${L * 2 + 4} ${B * 2 + 4}" width="${L * 2 + 4}" height="${B * 2 + 4}" aria-hidden="true">${o}</svg>`, L * 2 + 4, B * 2 + 4];
}

/* ============================================================ unit symbols */

export type UnitKind = "inf" | "abn" | "para";

/** Standard military map symbol for an infantry formation, with its designation. */
export function counterArt(kind: UnitKind, color: string, label: string) {
  const sym =
    kind === "inf"
      ? `<path d="M1,1 L27,17 M27,1 L1,17" stroke="currentColor" stroke-width="1.4"/>`
      : `<path d="M1,1 L27,17 M27,1 L1,17" stroke="currentColor" stroke-width="1.4"/><path d="M8,15 q3,-4 6,0 q3,-4 6,0" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
  return `<span class="unit-label">${label}</span><svg viewBox="0 0 28 18" width="30" height="20" aria-hidden="true"><rect x="0.7" y="0.7" width="26.6" height="16.6" fill="${color}" fill-opacity="0.38" stroke="currentColor" stroke-width="1.4"/>${sym}</svg>`;
}
