/**
 * A campaign played out on the home page map.
 *
 * The scene's two sides (`sides`, force ids from the catalogue, named and
 * coloured by the first two faction markers on the map: data-name and
 * data-color) fight over the campaign's real objectives with the formations
 * and equipment that fought there (lib/war/scenes). Armour and infantry
 * pick the nearest objective they don't hold, advance on it, engage enemies
 * in range, and capture it by holding it uncontested. Artillery batteries
 * shell whatever comes within reach. Losses are replaced: by landing craft
 * from the fleet where a side came by sea, otherwise from the map edge.
 * Warships shell enemy positions; fighters strafe and bombers bomb. Nothing
 * here takes input except hovering (`pick`).
 *
 * Positions are kept in map units and converted to pixels each frame with the
 * current fit, so the battle survives resizes. Units keep a minimum distance
 * from each other on screen, and each warship keeps to its own stretch of the
 * fleet's line, so nothing piles up on top of anything else.
 */
import { formatClock, projector, type Armour, type Battery, type Campaign, type Fit, type ForceId, type Infantry, type LonLat, type Raid, type Train, type Vessel } from "@/lib/campaigns";
import { activeAt, inRegion } from "@/lib/war/features";
import { entryPoint } from "@/lib/war/map-items";
import { fights } from "@/lib/war/forces";
import { campaignDate } from "@/lib/war/layout";
import { artillery, shellHit, smallArms, spark, tracers } from "./battle";
import {
  ARTILLERY_INFO,
  PLANE_INFO,
  TANK_INFO,
  TRUCK_INFO,
  VESSEL_INFO,
  counterArt,
  gunArt,
  jeepArt,
  planeArt,
  shipArt,
  tankArt,
  trainArt,
  truckArt,
  vesselArt,
  type ArtilleryModel,
  type PlaneModel,
  type VehicleModel
} from "./war-art";

type P = { x: number; y: number };
/** A force id of the scene's record. Units and craft belong to one of the scene's two sides. */
type Side = ForceId;
type SideInfo = { id: ForceId; name: string; color: string };

export type PickInfo = {
  title: string;
  subtitle: string;
  side: string | null;
  color: string;
  status: string;
  strength?: number; // 0..1
  control?: number; // 0..1, first side's share of an objective
};

/** `side` is the force id the report is about (whose action or success it is), or null. */
export type Report = { time: string; text: string; side: ForceId | null };

type Ground = {
  id: number;
  kind: "tank" | "inf" | "gun";
  side: Side;
  x: number;
  y: number;
  heading: number;
  hp: number;
  maxHp: number;
  el: HTMLElement;
  title: string;
  unit: string;
  size: number; // on-screen radius in px, for spacing
  // armour and guns
  model?: VehicleModel;
  gun?: ArtilleryModel;
  fixed?: boolean;
  turret?: SVGGElement | null;
  turretAngle: number;
  muzzle: number; // px from centre to muzzle
  // behaviour
  range: number;
  damage: number;
  accuracy: number;
  speed: number;
  reload: [number, number];
  nextFire: number;
  nextThink: number;
  goal: P | null;
  arrived: boolean;
  objective: Obj | null;
  engaging: Ground | null;
  status: string;
  alive: boolean;
  offset: P;
  trail: P[];
  nation?: string;
};

type Obj = { id: string; name: string; x: number; y: number; control: number; owner: Side; el: HTMLElement; contested: boolean };

type Ship = { id: number; name: string; cls: string; x: number; y: number; dir: 1 | -1; speed: number; el: HTMLElement; nextFire: number; w: number; lane: [number, number]; row: number; t: number };

type Boat = { id: number; x: number; y: number; to: P; el: HTMLElement; beach: string; land: () => void };

type Plane = {
  id: number;
  side: Side;
  model: PlaneModel;
  unit: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  el: HTMLElement;
  body: HTMLElement;
  shadow: HTMLElement;
  mission: "strafe" | "attack" | "bomb";
  target: P;
  struck: boolean;
  bombs: number;
  status: string;
  /** The airfield it took off from and lands back on, when it flew from one on the map. */
  home?: P;
  homing?: boolean;
  born: number;
};

/** Trains, supply trucks, raiding parties and enemy craft: things that run along a route rather than fight for objectives. */
type Mover = {
  id: number;
  kind: "vessel" | "train" | "truck" | "raid";
  side: Side;
  title: string;
  unit: string;
  x: number;
  y: number;
  heading: number;
  path: Path | null;
  d: number;
  end: number; // where along the path this run stops
  dir: 1 | -1;
  speed: number;
  wait: number;
  el: HTMLElement;
  cars: { el: HTMLElement; len: number; spin: boolean }[];
  gap: number;
  at: P[]; // where each car is, for hovering
  hp: number;
  maxHp: number;
  alive: boolean;
  status: string;
  nextFire: number;
  vessel?: Vessel;
  train?: Train;
  raid?: Raid;
  submarine?: boolean;
  goal?: Ground | null;
  leg?: "out" | "back";
  depot?: P;
};

type Path = { pts: P[]; cum: number[]; total: number };

function makePath(pts: P[]): Path {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
  return { pts, cum, total: cum[cum.length - 1] };
}

/** The point `d` along a path, carrying on straight past either end. */
function along(path: Path, d: number): P & { a: number } {
  const { pts, cum } = path;
  let i = 0;
  while (i < pts.length - 2 && cum[i + 1] < d) i++;
  const a = pts[i];
  const b = pts[i + 1];
  const len = cum[i + 1] - cum[i] || 1e-9;
  const t = (d - cum[i]) / len;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: Math.atan2(b.y - a.y, b.x - a.x) };
}

const shortTruck = (name: string) => name.replace(/ (\d|truck|lorry|amphibious).*$/, "");

const CAPTURE_RADIUS = 0.038;
const ORD = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const angleTo = (a: P, b: P) => Math.atan2(b.y - a.y, b.x - a.x);
function wrap(d: number) {
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
const turn = (from: number, to: number, max: number) => from + Math.max(-max, Math.min(max, wrap(to - from)));
/** Compass direction of a map point seen from the centre of the map. */
const compass = (p: P) => (Math.abs(p.x) > Math.abs(p.y) ? (p.x > 0 ? "east" : "west") : p.y > 0 ? "south" : "north");

export function startTheatre(opts: {
  campaign: Campaign;
  stage: HTMLElement;
  ground: HTMLElement;
  air: HTMLElement;
  fx: HTMLElement;
  getFit: () => Fit;
  onReport: (r: Report) => void;
  onScore: (held: [number, number]) => void;
  /** Pairs of force ids that fight each other; by default the scene's two sides. */
  enemies?: [ForceId, ForceId][];
}) {
  const { campaign: c, stage, ground, air, fx, getFit, onReport, onScore } = opts;
  // The two sides: A is the first (the side the fleet supports), B the second.
  const [A, B] = c.sides;
  const war = { enemies: opts.enemies ?? [[A, B]] };
  /** Whether two forces fight each other in this scene. */
  const foe = (a: Side, b: Side) => fights(war, a, b);
  /** The other contesting side: who gets the credit when one of `f`'s losses is reported. */
  const other = (f: Side): Side => (f === A ? B : A);
  const CAPS: Record<Side, { tank: number; inf: number }> = { [A]: { tank: 3, inf: 4 }, [B]: { tank: 4, inf: 4 } };
  const proj = projector(c);
  const at = (ll: LonLat): P => proj.project(ll);
  // The historical features in place on the day the scene opens: supply
  // trucks run from the real depots, and aircraft use the real airfields.
  const features = activeAt(c.features ?? [], campaignDate(c));
  const depotOf = (side: Side): P | null => {
    const f = features.find((x) => x.id === c.supply?.[side]?.depot);
    return f ? at(f.at) : null;
  };
  // Airfields near enough to the battle to fly from (within half the map's width of it).
  const { lon0, lon1, lat0, lat1 } = c.bbox;
  const flyable = { lon0: lon0 - (lon1 - lon0) / 2, lon1: lon1 + (lon1 - lon0) / 2, lat0: lat0 - (lat1 - lat0) / 2, lat1: lat1 + (lat1 - lat0) / 2 };
  const airfields = (side: Side) => features.filter((f) => f.kind === "airfield" && !f.noSorties && f.force === side && inRegion(f.at, flyable));
  const art = { winter: c.terrain === "snow", desert: c.terrain === "desert" };

  const markers = [...stage.querySelectorAll<HTMLElement>("[data-target]")];
  const sides: [SideInfo, SideInfo] = [
    { id: A, name: markers[0]?.dataset.name || "Allies", color: markers[0]?.dataset.color || "#3f6fa8" },
    { id: B, name: markers[1]?.dataset.name || "Axis", color: markers[1]?.dataset.color || "#9c3328" }
  ];
  const sideOf = (f: Side) => (f === A ? sides[0] : sides[1]);

  let stopped = false;
  let F = getFit();
  const px = (p: P) => ({ x: F.tx + p.x * F.s, y: F.ty + p.y * F.s });
  const shake = () => stage.querySelector<HTMLElement>(".campaign-map");

  /* -------------------------------------------------------- game clock */
  let minutes = 0;
  // Held by the visitor (the War room's pause button). Timers already set
  // (ships, supply trucks) still fire while paused; their reports are dropped.
  let paused = false;
  const report = (text: string, side: Side | null) => {
    if (paused) return;
    onReport({ time: formatClock(c, minutes), text, side });
  };

  /* ------------------------------------------------------- objectives */
  const objectives: Obj[] = c.towns
    .filter((t) => t.objective)
    .map((t) => {
      const el = document.createElement("div");
      el.className = "objective";
      el.innerHTML = `<span class="objective-ring"></span><span class="objective-flag"></span>`;
      ground.appendChild(el);
      const p = at(t.at);
      const owner: Side = t.held ?? B;
      return { id: t.id, name: t.name, x: p.x, y: p.y, control: owner === A ? 1 : 0, owner, el, contested: false };
    });
  const townsAt = c.towns.map((t) => ({ name: t.name, ...at(t.at) }));
  const nearestTown = (p: P) => townsAt.reduce((a, b) => (dist(p, b) < dist(p, a) ? b : a)).name;
  const score = (): [number, number] => [objectives.filter((o) => o.owner === A).length, objectives.filter((o) => o.owner === B).length];
  let lastScore = "";
  const pushScore = () => {
    const s = score();
    if (s.join() !== lastScore) {
      lastScore = s.join();
      onScore(s);
    }
  };

  /* ----------------------------------------------------------- forces */
  const units: Ground[] = [];
  const ships: Ship[] = [];
  const boats: Boat[] = [];
  const planes: Plane[] = [];
  let nextId = 1;
  const companies: Record<string, number> = {};

  function base(side: Side, p: P, el: HTMLElement) {
    return {
      id: nextId++,
      side,
      x: p.x,
      y: p.y,
      heading: side === A ? -Math.PI / 2 : Math.PI / 2,
      el,
      turretAngle: 0,
      nextFire: performance.now() + rand(1500, 4000),
      nextThink: 0,
      goal: null,
      arrived: false,
      objective: null,
      engaging: null,
      status: "Moving up",
      alive: true,
      offset: { x: rand(-0.02, 0.02), y: rand(-0.016, 0.016) },
      trail: []
    };
  }

  function addTank(side: Side, p: P, spec?: Armour) {
    const choice = spec ?? pick(c.armour[side]);
    const info = TANK_INFO[choice.model];
    const [svg, w, h] = tankArt(choice.model, art);
    const el = document.createElement("div");
    el.className = "theatre-tank";
    el.style.setProperty("--w", `${w}px`);
    el.style.setProperty("--h", `${h}px`);
    el.innerHTML = svg;
    const g: Ground = {
      ...base(side, p, el),
      kind: "tank",
      hp: info.hp,
      maxHp: info.hp,
      title: info.name,
      unit: choice.unit,
      nation: choice.nation,
      size: Math.max(w, h) * 0.42,
      model: choice.model,
      fixed: !!info.fixed,
      turret: info.fixed ? null : el.querySelector<SVGGElement>(".turret"),
      muzzle: w * 0.55,
      range: info.range,
      damage: info.damage,
      accuracy: info.accuracy,
      speed: info.speed,
      reload: [4200, 6800]
    };
    return enter(g);
  }

  function addInfantry(side: Side, p: P, spec?: Infantry) {
    const choice = spec ?? pick(c.infantry[side]);
    companies[choice.short] = (companies[choice.short] || 0) + 1;
    const el = document.createElement("div");
    el.className = "theatre-unit";
    el.innerHTML = counterArt(choice.kind, sideOf(side).color, choice.short) + `<span class="squad">${"<i></i>".repeat(5)}</span>`;
    const g: Ground = {
      ...base(side, p, el),
      kind: "inf",
      hp: 60,
      maxHp: 60,
      title: choice.unit,
      unit: `${ORD(companies[choice.short])} company group`,
      nation: choice.nation,
      size: 17,
      muzzle: 0,
      range: 0.1,
      damage: 7,
      accuracy: 0.55,
      speed: 0.0105,
      reload: [1400, 2400]
    };
    return enter(g);
  }

  function addBattery(side: Side, b: Battery) {
    const info = ARTILLERY_INFO[b.model];
    // Drawn smaller than true scale beside the vehicles, so a battery reads as one symbol.
    const [svg, full] = gunArt(b.model, art);
    const size = Math.round(full * 0.55);
    const el = document.createElement("div");
    el.className = "theatre-tank theatre-gun";
    el.style.setProperty("--w", `${size}px`);
    el.style.setProperty("--h", `${size}px`);
    el.innerHTML = svg;
    el.querySelector("svg")?.setAttribute("width", String(size));
    el.querySelector("svg")?.setAttribute("height", String(size));
    const g: Ground = {
      ...base(side, at(b.at), el),
      heading: 0,
      kind: "gun",
      hp: 110,
      maxHp: 110,
      title: info.name,
      unit: b.unit,
      size: size * 0.4,
      gun: b.model,
      turret: el.querySelector<SVGGElement>(".turret"),
      muzzle: size * 0.3,
      range: info.direct ? 0.3 : 0.55,
      damage: info.damage,
      accuracy: info.direct ? 0.6 : 1,
      speed: 0,
      reload: [info.reload * 900, info.reload * 1200],
      status: "Laid and waiting for targets"
    };
    // Face the enemy's side of the map to begin with.
    const enemy = objectives.filter((o) => o.owner !== side);
    if (enemy.length) g.turretAngle = angleTo(g, enemy.reduce((a, o) => (dist(g, o) < dist(g, a) ? o : a)));
    return enter(g);
  }

  function enter(g: Ground) {
    ground.appendChild(g.el);
    g.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800 });
    units.push(g);
    return g;
  }

  // Opening positions.
  const place = (where: string | LonLat): P => {
    if (typeof where !== "string") return at(where);
    const b = c.beaches?.find((x) => x.name === where);
    if (b) return at(b.shore);
    return at(c.towns.find((t) => t.id === where)!.at);
  };
  for (const s of c.start) {
    const p = place(s.at);
    const jitter = { x: p.x + rand(-0.012, 0.012), y: p.y + rand(-0.01, 0.01) };
    if (s.armour) addTank(s.force, jitter, s.armour);
    else addInfantry(s.force, jitter, s.infantry);
  }
  for (const side of c.sides) for (const b of c.artillery[side] ?? []) addBattery(side, b);

  // The fleet lies in two staggered rows. Each ship keeps to its own stretch of
  // its row, and neighbours in the same row have stretches that only touch, so
  // ships never overlap.
  const fleetFrom = c.fleet ? at(c.fleet.from) : null;
  const fleetTo = c.fleet ? at(c.fleet.to) : null;
  const fleetAngle = fleetFrom && fleetTo ? angleTo(fleetFrom, fleetTo) : 0;
  const fleetPoint = (t: number): P => ({ x: fleetFrom!.x + (fleetTo!.x - fleetFrom!.x) * t, y: fleetFrom!.y + (fleetTo!.y - fleetFrom!.y) * t });
  const fleetLength = fleetFrom && fleetTo ? dist(fleetFrom, fleetTo) : 0;
  c.fleet?.ships.forEach((s, i, all) => {
    const [svg, w] = shipArt(s.model);
    const el = document.createElement("div");
    el.className = "theatre-ship";
    el.innerHTML = svg;
    ground.appendChild(el);
    const n = all.length;
    const lane: [number, number] = n === 1 ? [0, 1] : [i / (n + 1), (i + 2) / (n + 1)];
    const row = n === 1 ? 0 : i % 2 ? 1 : -1;
    const p = fleetPoint((lane[0] + lane[1]) / 2);
    ships.push({ id: nextId++, name: s.name, cls: s.cls, ...p, t: (lane[0] + lane[1]) / 2, dir: i % 2 ? -1 : 1, speed: 0.0028, el, nextFire: performance.now() + rand(4000, 9000) + i * 2500, w, lane, row });
  });
  const craftModel = c.fleet?.craft.includes("LVT") ? "lvt" : "lcvp";
  const craftInfo = craftModel === "lvt" ? "Amphibious tractor, US Marine Corps" : "Landing craft, US Navy";

  /* ---------------------------------------- trains, trucks, raids, craft */
  const movers: Mover[] = [];

  function mover(kind: Mover["kind"], side: Side, cars: { html: string; len: number; spin?: boolean }[], gap: number, extra: Partial<Mover>): Mover {
    const el = document.createElement("div");
    el.className = "theatre-mover";
    const els = cars.map((car) => {
      const e = document.createElement("div");
      e.className = "car";
      e.innerHTML = car.html;
      el.appendChild(e);
      return { el: e, len: car.len, spin: car.spin ?? true };
    });
    ground.prepend(el);
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
    const m: Mover = {
      id: nextId++,
      kind,
      side,
      title: "",
      unit: "",
      x: 0,
      y: 0,
      heading: 0,
      path: null,
      d: 0,
      end: 0,
      dir: 1,
      speed: 0.02,
      wait: 0,
      el,
      cars: els,
      gap,
      at: [],
      hp: 60,
      maxHp: 60,
      alive: true,
      status: "",
      nextFire: performance.now() + rand(6000, 12000),
      ...extra
    };
    m.maxHp = m.hp;
    movers.push(m);
    return m;
  }

  function removeMover(m: Mover, after = 0, ms = 1400) {
    window.setTimeout(() => {
      const fade = m.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "forwards" });
      fade.onfinish = () => {
        m.el.remove();
        const i = movers.indexOf(m);
        if (i >= 0) movers.splice(i, 1);
      };
    }, after);
  }

  function spawnVessel(v: Vessel) {
    if (stopped) return;
    const info = VESSEL_INFO[v.model];
    const [svg, w] = vesselArt(v.model);
    const wake = info.submarine ? 16 : v.model === "torpedoboat" ? 34 : 26;
    const path = makePath(v.path.map(at));
    const m = mover("vessel", v.force, [{ html: `<span class="wake" style="left:${-w / 2 - wake + 3}px;width:${wake}px"></span>${svg}`, len: w }], 0, {
      title: v.name,
      unit: v.cls,
      vessel: v,
      path,
      end: path.total,
      speed: info.speed,
      hp: info.hp,
      submarine: info.submarine,
      status: info.submarine ? "Creeping in at periscope depth" : "Running in to attack the shipping"
    });
    m.el.toggleAttribute("data-submerged", !!info.submarine);
    report(`${v.name} sighted off ${nearestTown(path.pts[0])}`, v.force);
  }

  function spawnTrain(t: Train) {
    if (stopped || !c.rail?.[t.rail]) return;
    const path = makePath(c.rail[t.rail].map(at));
    const a = path.total * t.span[0];
    const b = path.total * t.span[1];
    const forward = Math.random() < 0.5;
    const cars = trainArt(t.nation).map(([html, len]) => ({ html, len }));
    const m = mover("train", t.force, cars, 1.5, {
      title: t.name,
      unit: t.unit,
      train: t,
      path,
      d: forward ? a : b,
      end: forward ? b : a,
      dir: forward ? 1 : -1,
      speed: 0.016,
      hp: 80
    });
    m.status = `Running up to ${nearestTown(along(path, m.end))}`;
  }

  function spawnTruck(side: Side) {
    const sup = c.supply?.[side];
    if (!sup) return;
    const own = units.filter((u) => u.alive && u.side === side && u.kind !== "gun");
    if (!own.length) return;
    const worst = own.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a));
    const goal = worst.hp < worst.maxHp * 0.9 ? worst : pick(own);
    const source = depotOf(side);
    if (!source) return;
    // A depot off the map sends its trucks in from that side; none if their road never crosses the map.
    const depot = entryPoint(source, goal, proj.box);
    if (!depot) return;
    const [svg, w] = truckArt(sup.model, art);
    const name = shortTruck(TRUCK_INFO[sup.model].name);
    const m = mover("truck", side, [{ html: svg, len: w }], 0, {
      title: TRUCK_INFO[sup.model].name,
      unit: sup.unit,
      x: depot.x,
      y: depot.y,
      heading: angleTo(depot, goal),
      speed: sup.model === "dukw" ? 0.018 : 0.024,
      hp: 30,
      goal,
      leg: "out",
      depot,
      status: `Bringing up fuel and ammunition to ${goal.title}`
    });
    if (Math.random() < 0.3) report(`${name} trucks of the ${sup.unit} head for ${nearestTown(goal)}`, side);
    return m;
  }

  function spawnRaid(r: Raid) {
    const path = makePath(r.path.map(at));
    let cars: { html: string; len: number; spin?: boolean }[];
    if (r.kind === "jeeps") {
      const [svg, w] = jeepArt(r.jeep ?? "us", art);
      cars = [0, 1, 2].map(() => ({ html: svg, len: w }));
    } else {
      cars = [{ html: `<div class="theatre-unit">${counterArt("inf", sideOf(r.force).color, r.short)}<span class="squad">${"<i></i>".repeat(5)}</span></div>`, len: 30, spin: false }];
    }
    mover("raid", r.force, cars, 7, {
      title: r.name,
      unit: r.kind === "jeeps" ? "Raiding party in jeeps" : "Raiding party on foot",
      raid: r,
      path,
      end: path.total,
      speed: r.kind === "jeeps" ? 0.034 : 0.012,
      hp: 70,
      status: "Raiding behind the lines"
    });
    report(r.start, r.force);
  }

  function damageMover(m: Mover, amount: number, by: string) {
    if (!m.alive) return;
    m.hp -= amount;
    if (m.hp > 0) return;
    m.alive = false;
    const where = nearestTown(m);
    const credit: Side = other(m.side);
    if (m.kind === "vessel") {
      if (m.submarine) report(`${m.title} forced deep and driven off${by ? ` by ${by}` : ""}`, credit);
      else {
        report(`${m.title} sunk off ${where}${by ? ` by ${by}` : ""}`, credit);
        m.el.classList.add("wrecked");
        artillery(fx, px(m), null);
      }
      const sink = m.el.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: "0.7" }], { duration: 3500, fill: "forwards", easing: "ease-in" });
      sink.onfinish = () => {
        m.el.remove();
        movers.splice(movers.indexOf(m), 1);
      };
      const v = m.vessel!;
      window.setTimeout(() => spawnVessel(v), rand(50000, 80000));
      return;
    }
    m.el.classList.add("wrecked");
    artillery(fx, px(m), null);
    const burn = window.setInterval(() => spark(fx, px({ x: m.x, y: m.y - 0.004 })), 450);
    window.setTimeout(() => clearInterval(burn), 8000);
    if (m.kind === "train") {
      report(`${m.title} shot up near ${where}${by ? ` by ${by}` : ""}`, credit);
      const t = m.train!;
      window.setTimeout(() => spawnTrain(t), rand(30000, 45000));
    } else if (m.kind === "truck") {
      if (Math.random() < 0.6) report(`${shortTruck(m.title)} supply truck destroyed near ${where}${by ? ` by ${by}` : ""}`, credit);
    } else report(`${m.title} caught and broken up near ${where}`, credit);
    removeMover(m, 8000);
  }

  /** Damage everything of the other side's that runs on a route within reach of a point. */
  function hitMovers(p: P, radius: number, side: Side, amount: number, by: string) {
    for (const m of [...movers]) if (m.alive && foe(m.side, side) && Math.min(...m.at.map((q) => dist(q, p)), dist(m, p)) < radius) damageMover(m, amount, by);
  }

  /** A torpedo's track running out from `from` to `to`; calls back when it gets there. */
  function torpedo(from: P, to: P, then: () => void) {
    const a = px(from);
    const b = px(to);
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const el = document.createElement("div");
    el.className = "fx-torpedo";
    el.style.width = `${len.toFixed(1)}px`;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    const tr = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) rotate(${ang.toFixed(3)}rad)`;
    fx.appendChild(el);
    const ms = Math.max(1200, len * 14);
    const run = el.animate([{ transform: `${tr} scaleX(0)` }, { transform: `${tr} scaleX(1)` }], { duration: ms, fill: "forwards", easing: "linear" });
    run.onfinish = () => {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, fill: "forwards" }).onfinish = () => el.remove();
      if (!stopped) then();
    };
  }

  function placeCars(m: Mover) {
    m.at = [];
    if (!m.path) {
      const p = px(m);
      m.cars[0].el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${m.heading.toFixed(3)}rad)`;
      m.at.push({ x: m.x, y: m.y });
      return;
    }
    let off = 0;
    m.cars.forEach((car, i) => {
      if (i) off += (m.cars[i - 1].len / 2 + m.gap + car.len / 2) / F.s;
      const q = along(m.path!, m.d - m.dir * off);
      const ang = q.a + (m.dir < 0 ? Math.PI : 0);
      if (i === 0) {
        m.x = q.x;
        m.y = q.y;
        m.heading = ang;
      }
      m.at.push(q);
      const p = px(q);
      car.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)${car.spin ? ` rotate(${ang.toFixed(3)}rad)` : ""}`;
    });
  }

  const nextTruck: Record<Side, number> = { [A]: performance.now() + rand(6000, 12000), [B]: performance.now() + rand(8000, 15000) };
  let nextRaid = performance.now() + rand(22000, 34000);
  for (const v of c.navy ?? []) window.setTimeout(() => spawnVessel(v), rand(4000, 16000));
  for (const t of c.trains ?? []) window.setTimeout(() => spawnTrain(t), rand(1000, 7000));

  function updateMovers(now: number, dt: number) {
    for (const side of c.sides) {
      if (now > nextTruck[side]) {
        nextTruck[side] = now + rand(14000, 24000);
        if (!movers.some((m) => m.kind === "truck" && m.side === side)) spawnTruck(side);
      }
    }
    if (c.raids?.length && now > nextRaid) {
      nextRaid = now + rand(80000, 120000);
      if (!movers.some((m) => m.kind === "raid")) spawnRaid(pick(c.raids));
    }

    for (const m of [...movers]) {
      if (!m.alive) {
        placeCars(m);
        continue;
      }
      if (m.kind === "truck") {
        const goal: P = m.leg === "out" && m.goal?.alive ? m.goal : m.depot!;
        if (m.leg === "out" && !m.goal?.alive) {
          m.leg = "back";
          m.status = "Returning to the depot";
        }
        const want = angleTo(m, goal);
        m.heading = turn(m.heading, want, dt * 2.5);
        const align = Math.max(0.2, Math.cos(wrap(want - m.heading)));
        m.x += Math.cos(m.heading) * m.speed * align * dt;
        m.y += Math.sin(m.heading) * m.speed * align * dt;
        if (dist(m, goal) < 0.022) {
          if (m.leg === "out" && m.goal) {
            const g = m.goal;
            g.hp = g.maxHp;
            if (Math.random() < 0.45) report(`${shortTruck(m.title)} trucks bring up fuel and ammunition to ${g.title} near ${nearestTown(g)}`, m.side);
            m.leg = "back";
            m.status = "Returning to the depot";
          } else if (m.leg === "back") {
            m.alive = false;
            removeMover(m, 0, 900);
          }
        }
        placeCars(m);
        continue;
      }

      const path = m.path!;
      if (now < m.wait) {
        placeCars(m);
        continue;
      }
      m.d += m.dir * m.speed * dt;
      const reached = m.dir > 0 ? m.d >= m.end : m.d <= m.end;
      if (reached) {
        m.d = m.end;
        if (m.kind === "vessel") {
          // Patrol back the other way.
          m.dir = m.dir > 0 ? -1 : 1;
          m.end = m.dir > 0 ? path.total : 0;
          m.wait = now + rand(1500, 3000);
        } else if (m.kind === "train") {
          const town = nearestTown(m);
          m.status = `Unloading at ${town}`;
          m.alive = false;
          if (Math.random() < 0.35) report(`${m.title} of the ${m.train!.unit} unloads at ${town}`, m.side);
          const t = m.train!;
          removeMover(m, rand(4000, 6500), 1600);
          window.setTimeout(() => spawnTrain(t), rand(12000, 20000));
        } else if (m.kind === "raid") {
          const r = m.raid!;
          const end = along(path, path.total);
          m.alive = false;
          m.status = "Withdrawing";
          artillery(fx, px(end), shake());
          window.setTimeout(() => !stopped && shellHit(fx, px({ x: end.x + 0.01, y: end.y - 0.006 }), 46), 500);
          window.setTimeout(() => !stopped && shellHit(fx, px({ x: end.x - 0.008, y: end.y + 0.008 }), 40), 900);
          hitMovers(end, 0.08, r.force, 90, r.name);
          for (const u of units) if (u.alive && foe(u.side, r.force) && dist(u, end) < 0.04) damage(u, 25, r.name);
          report(r.done.replace("{town}", nearestTown(end)), r.force);
          removeMover(m, 2500);
        }
      }
      placeCars(m);

      // Craft attack the other side's shipping with torpedoes.
      if (m.kind === "vessel" && m.alive && now > m.nextFire) {
        const range = VESSEL_INFO[m.vessel!.model].range;
        // The fleet sails with the first side.
        const enemyShips = foe(m.side, A) ? ships.filter((s) => dist(s, m) < range) : [];
        const enemyCraft = movers.filter((o) => o.kind === "vessel" && o.alive && foe(o.side, m.side) && dist(o, m) < range);
        if (enemyShips.length || enemyCraft.length) {
          m.nextFire = now + rand(14000, 22000);
          const ship = enemyShips.length && (!enemyCraft.length || Math.random() < 0.7) ? pick(enemyShips) : null;
          const craft = ship ? null : pick(enemyCraft);
          const aim: P = ship ?? craft!;
          m.status = `Torpedo attack on ${ship ? ship.name : craft!.title}`;
          torpedo({ x: m.x, y: m.y }, { x: aim.x, y: aim.y }, () => {
            if (ship) {
              if (Math.random() < 0.3) {
                artillery(fx, px(ship), shake());
                report(`Torpedo from ${m.title} hits ${ship.name}; damage control parties at work`, m.side);
              } else if (Math.random() < 0.4) report(`Torpedoes from ${m.title} narrowly miss ${ship.name}`, m.side);
            } else if (craft?.alive) {
              if (Math.random() < 0.45) {
                shellHit(fx, px(craft), 40);
                damageMover(craft, 60, `a torpedo from ${m.title}`);
              }
            }
          });
        }
      }
    }
  }

  /* ----------------------------------------------------- reinforcements */
  const pending: Record<Side, { tank: number; inf: number }> = { [A]: { tank: 0, inf: 0 }, [B]: { tank: 0, inf: 0 } };
  let nextReinforce = performance.now() + 6000;

  function landFromSea(side: Side, kind: "tank" | "inf") {
    const spec = kind === "tank" ? pick(c.armour[side]) : pick(c.infantry[side]);
    // Formations land on their own nation's beaches where the campaign says whose is whose.
    const beaches = c.beaches!;
    const own = spec.nation ? beaches.filter((b) => b.nation === spec.nation) : [];
    const b = pick(own.length ? own : beaches);
    const shore = at(b.shore);
    // Come ashore somewhere along the beach, not all on one spot.
    const t = rand(0.15, 0.85);
    const a = at(b.from);
    const z = at(b.to);
    const land = { x: a.x + (z.x - a.x) * t, y: a.y + (z.y - a.y) * t };
    const sea = fleetLength ? fleetPoint(Math.max(0, Math.min(1, ((land.x - fleetFrom!.x) * Math.cos(fleetAngle) + (land.y - fleetFrom!.y) * Math.sin(fleetAngle)) / fleetLength))) : { x: shore.x, y: shore.y - 0.12 };
    const start = { x: sea.x + rand(-0.02, 0.02), y: sea.y + rand(-0.01, 0.01) };
    const [svg] = shipArt(craftModel);
    const el = document.createElement("div");
    el.className = "theatre-boat";
    el.innerHTML = svg;
    ground.appendChild(el);
    pending[side][kind]++;
    boats.push({
      id: nextId++,
      x: start.x,
      y: start.y,
      to: land,
      el,
      beach: b.name,
      land: () => {
        pending[side][kind]--;
        const g = kind === "tank" ? addTank(side, land, spec as Armour) : addInfantry(side, land, spec as Infantry);
        report(`${kind === "tank" ? `${g.title}s of ${g.unit}` : g.title} come ashore at ${b.name}`, side);
      }
    });
  }

  function arriveOverland(side: Side, kind: "tank" | "inf") {
    const entry = c.entry[side];
    const pts = "points" in entry ? entry.points : [];
    const e = at(pick(pts));
    const p = { x: e.x + rand(-0.03, 0.03), y: e.y + rand(-0.03, 0.03) };
    const g = kind === "tank" ? addTank(side, p) : addInfantry(side, p);
    report(`${kind === "tank" ? `${g.title}s of ${g.unit}` : g.title} move up from the ${compass(e)}`, side);
  }

  function reinforce(now: number) {
    if (now < nextReinforce) return;
    nextReinforce = now + rand(4500, 7500);
    const [a, b] = score();
    for (const side of c.sides) {
      // Whoever is losing ground gets a little more.
      const lead = side === A ? b - a : a - b;
      const extra = lead >= 4 ? 2 : lead >= 2 ? 1 : 0;
      for (const kind of ["tank", "inf"] as const) {
        const have = units.filter((u) => u.side === side && u.kind === kind && u.alive).length + pending[side][kind];
        if (have < CAPS[side][kind] + extra && Math.random() < (extra ? 0.9 : 0.55)) {
          const bySea = "beaches" in c.entry[side] && c.beaches?.length && ships.length;
          if (bySea) landFromSea(side, kind);
          else {
            pending[side][kind]++;
            window.setTimeout(() => {
              pending[side][kind]--;
              arriveOverland(side, kind);
            }, rand(1500, 4000));
          }
          return;
        }
      }
    }
  }

  /* ------------------------------------------------------------- combat */
  function damage(target: Ground, amount: number, by: string) {
    if (!target.alive) return;
    target.hp -= amount;
    if (target.hp > 0) return;
    target.alive = false;
    const where = nearestTown(target);
    const credit: Side = other(target.side);
    if (target.kind !== "inf") {
      target.el.classList.add("wrecked");
      artillery(fx, px(target), null);
      const burn = window.setInterval(() => spark(fx, px({ x: target.x, y: target.y - 0.004 })), 420);
      report(
        target.kind === "gun"
          ? `${target.unit} silenced near ${where}${by ? ` by ${by}` : ""}`
          : `${target.title} of ${target.unit} knocked out near ${where}${by ? ` by ${by}` : ""}`,
        credit
      );
      window.setTimeout(() => {
        clearInterval(burn);
        const fade = target.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500, fill: "forwards" });
        fade.onfinish = () => target.el.remove();
      }, 9000);
      // A silenced battery is back in action after a while.
      if (target.kind === "gun") {
        const b = c.artillery[target.side].find((x) => x.unit === target.unit);
        if (b)
          window.setTimeout(() => {
            if (stopped) return;
            addBattery(target.side, b);
            report(`${target.unit} back in action`, target.side);
          }, rand(40000, 60000));
      }
    } else {
      target.el.classList.add("routed");
      report(`${target.title} forced back near ${where}`, credit);
      const fade = target.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1600, fill: "forwards" });
      fade.onfinish = () => target.el.remove();
    }
    window.setTimeout(() => {
      const i = units.indexOf(target);
      if (i >= 0) units.splice(i, 1);
    }, 11000);
  }

  function nearestEnemy(u: Ground, range: number) {
    let best: Ground | null = null;
    let score = Infinity;
    for (const o of units) {
      if (!o.alive || !foe(o.side, u.side)) continue;
      const d = dist(u, o);
      if (d > range) continue;
      // Armour looks for armour first; guns for whatever is moving on them.
      const s = d * (u.kind === "tank" && o.kind === "tank" ? 0.6 : 1) * (o.kind === "gun" ? 1.3 : 1);
      if (s < score) {
        score = s;
        best = o;
      }
    }
    return best;
  }

  const muzzleOf = (u: Ground) => {
    const from = px(u);
    const ang = u.kind === "gun" ? u.turretAngle : u.heading + u.turretAngle;
    return { x: from.x + Math.cos(ang) * u.muzzle, y: from.y + Math.sin(ang) * u.muzzle };
  };

  function fire(u: Ground, t: Ground, now: number) {
    u.nextFire = now + rand(u.reload[0], u.reload[1]);
    const hit = Math.random() < u.accuracy;
    if (u.kind === "gun" && !ARTILLERY_INFO[u.gun!].direct) return barrage(u, t);
    if (u.kind !== "inf") {
      const tip = muzzleOf(u);
      const to = px(t);
      const miss = hit ? to : { x: to.x + rand(-26, 26), y: to.y + rand(-26, 26) };
      tracers(fx, tip, miss, 1);
      shellHit(fx, tip, 16);
      if (u.kind === "tank") {
        const ang = u.heading + u.turretAngle;
        u.el.animate(
          [{ translate: "0 0" }, { translate: `${(-Math.cos(ang) * 3).toFixed(1)}px ${(-Math.sin(ang) * 3).toFixed(1)}px` }, { translate: "0 0" }],
          { duration: 280, easing: "ease-out" }
        );
      }
      window.setTimeout(() => {
        shellHit(fx, miss, t.kind === "inf" ? 52 : 40);
        if (hit) damage(t, t.kind === "inf" ? 24 : u.damage * rand(0.8, 1.2), u.kind === "gun" ? u.title.replace(/s$/, "") : "");
      }, Math.max(160, Math.hypot(miss.x - tip.x, miss.y - tip.y) / 2.2));
    } else {
      const from = px(u);
      const to = px(t);
      smallArms(fx, from, to, 3);
      // Bazooka, PIAT, or Panzerfaust at close range.
      const antiTank = t.kind !== "inf" && dist(u, t) < 0.06 && Math.random() < 0.18;
      window.setTimeout(() => {
        if (antiTank) {
          shellHit(fx, to, 34);
          damage(t, 40, "an anti-tank team");
        } else if (hit) {
          spark(fx, to);
          damage(t, t.kind === "inf" ? u.damage * rand(0.7, 1.3) : 1, "");
        }
      }, 220);
    }
  }

  /** Indirect fire: a salvo lands around the target after the shells' flight time. */
  function barrage(u: Ground, t: Ground) {
    const info = ARTILLERY_INFO[u.gun!];
    const rockets = u.gun === "katyusha" || u.gun === "nebelwerfer";
    const aim = { x: t.x, y: t.y };
    const tip = muzzleOf(u);
    u.status = `Firing on ${nearestTown(aim)}`;
    for (let i = 0; i < info.salvo; i++) {
      const fall = { x: aim.x + rand(-0.016, 0.016), y: aim.y + rand(-0.016, 0.016) };
      const delay = rockets ? i * 110 : i * 380;
      window.setTimeout(() => {
        if (stopped) return;
        shellHit(fx, tip, rockets ? 18 : 24);
        if (rockets) tracers(fx, tip, px(fall), 1);
      }, delay);
      window.setTimeout(() => {
        if (stopped) return;
        if (i < 2) artillery(fx, px(fall), i === 0 ? shake() : null);
        else shellHit(fx, px(fall), 44);
        for (const o of units) if (o.alive && foe(o.side, u.side) && dist(o, fall) < 0.026) damage(o, o.kind === "inf" ? info.damage : info.damage * 0.6, info.name.replace(/s$/, "") + " fire");
      }, delay + (rockets ? 900 : 1500));
    }
    if (Math.random() < 0.3) report(`${u.title} of ${u.unit} fire on ${nearestTown(aim)}`, u.side);
  }

  /* ------------------------------------------------------------ thinking */
  function think(u: Ground, now: number) {
    u.nextThink = now + rand(1800, 3000);
    // Defend a held objective that is under threat; otherwise take the nearest one we don't hold.
    let best: Obj | null = null;
    let bestScore = Infinity;
    for (const o of objectives) {
      const ours = o.owner === u.side && o.control === (u.side === A ? 1 : 0);
      const threatened = o.contested || (o.owner === u.side && !ours);
      if (ours && !threatened) continue;
      const s = dist(u, o) * (threatened ? 0.55 : 1) * rand(0.9, 1.15);
      if (s < bestScore) {
        bestScore = s;
        best = o;
      }
    }
    if (!best) {
      // Everything held: garrison the nearest objective.
      best = objectives.filter((o) => o.owner === u.side).sort((a, b) => dist(u, a) - dist(u, b))[0] ?? null;
      u.status = best ? `Holding ${best.name}` : "Holding";
    }
    if (best !== u.objective) u.arrived = false;
    u.objective = best;
    u.goal = best ? { x: best.x + u.offset.x, y: best.y + u.offset.y } : null;
  }

  /* -------------------------------------------------------------- aircraft */
  let nextSortie = performance.now() + 5000;
  function sortie() {
    const side: Side = Math.random() < (c.id === "kursk" ? 0.5 : 0.62) ? A : B;
    const enemies = units.filter((u) => u.alive && foe(u.side, side));
    const enemyObjs = objectives.filter((o) => o.owner !== side);
    const bomber = side === A ? c.air.bomber : undefined;
    const bomb = !!bomber && Math.random() < 0.35 && enemyObjs.length > 0;
    const model: PlaneModel = bomb ? bomber! : pick(c.air.by[side]);
    const info = PLANE_INFO[model];
    const mission: Plane["mission"] = bomb ? "bomb" : info.role === "attack" ? "attack" : "strafe";
    const routes = movers.filter((m) => m.alive && foe(m.side, side) && m.kind !== "raid");
    const onRoute = !bomb && routes.length > 0 && Math.random() < 0.35 ? pick(routes) : null;
    const target: (P & { name?: string }) | null = bomb ? pick(enemyObjs) : onRoute ? { x: onRoute.x, y: onRoute.y } : enemies.length ? pick(enemies) : null;
    if (!target) return;
    const unit = c.air.units?.[model] ?? info.unit;
    // Most sorties fly from one of the side's airfields on or near the map, and land back on it; the rest come in from off the map.
    const fields = airfields(side);
    const field = fields.length && Math.random() < 0.6 ? pick(fields) : null;
    const home = field ? at(field.at) : undefined;
    const dir = home ? angleTo(home, target) : rand(0, Math.PI * 2);
    const count = bomb ? 3 : 2;
    // A field right beside its target would leave a bomber no run-in to release on: at least 0.2 of the map's width.
    const reach = home ? Math.max(0.2, dist(home, target)) : 1.1;
    const where = target.name ?? nearestTown(target);
    for (let i = 0; i < count; i++) {
      // Vic formation: leader ahead, wingmen back and out to either side (off a runway, one behind the other).
      const back = i === 0 ? 0 : home ? i * 0.012 : bomb ? 0.09 : 0.055;
      const out = i === 0 || home ? 0 : (i % 2 ? 1 : -1) * (bomb ? 0.09 : 0.05);
      const sx = target.x - Math.cos(dir) * (reach + back) - Math.sin(dir) * out;
      const sy = target.y - Math.sin(dir) * (reach + back) + Math.cos(dir) * out;
      const [svg] = planeArt(model, { stripes: c.id === "normandy" && side === A, desert: c.terrain === "desert" });
      const el = document.createElement("div");
      el.className = "theatre-plane";
      el.innerHTML = `<div class="plane-shadow">${svg}</div><div class="plane-body">${svg}</div>`;
      air.appendChild(el);
      planes.push({
        id: nextId++,
        side,
        model,
        unit,
        x: sx,
        y: sy,
        vx: Math.cos(dir) * info.speed,
        vy: Math.sin(dir) * info.speed,
        heading: dir,
        el,
        body: el.querySelector(".plane-body") as HTMLElement,
        shadow: el.querySelector(".plane-shadow") as HTMLElement,
        mission,
        target: { x: target.x + Math.sin(dir) * out * 0.4, y: target.y - Math.cos(dir) * out * 0.4 },
        struck: false,
        bombs: bomb ? 4 : mission === "attack" ? 1 : 0,
        status:
          (bomb ? `Bombing run on ${where}` : mission === "attack" ? `Ground-attack run near ${where}` : `Strafing run near ${where}`) +
          (field ? ` from ${field.label ?? field.name}` : ""),
        home,
        born: performance.now()
      });
    }
    if (bomb) report(`${info.name.split(" ")[0]}s of the ${unit} bomb ${where}`, side);
    else if (Math.random() < 0.4) report(`${info.name}s of ${unit} attack near ${where}`, side);
  }

  /* ------------------------------------------------------------- loop */

  /** Keep units a little apart on screen so symbols and vehicles never sit on top of each other. */
  function separate() {
    const live = units.filter((u) => u.alive);
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i];
        const b = live[j];
        // Spacing in the map's own units at its unzoomed scale: zooming a record's map (record-theatre.tsx) never changes how units move.
        const min = ((a.size + b.size + 4) * (Number(stage.dataset.zoom) || 1)) / F.s;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d >= min) continue;
        const nx = d > 1e-6 ? dx / d : Math.cos(a.id * 2.4);
        const ny = d > 1e-6 ? dy / d : Math.sin(a.id * 2.4);
        const push = (min - d) * 0.12;
        // Guns are dug in; anything else gives way.
        const wa = a.kind === "gun" ? 0 : b.kind === "gun" ? 1 : 0.5;
        const wb = 1 - wa;
        a.x -= nx * push * wa * 2;
        a.y -= ny * push * wa * 2;
        b.x += nx * push * wb * 2;
        b.y += ny * push * wb * 2;
      }
    }
  }

  function update(now: number, dt: number) {
    F = getFit();
    minutes += dt * 2; // two minutes of battle a second

    // Ground forces.
    for (const u of units) {
      if (!u.alive) {
        const p = px(u);
        u.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${u.kind === "tank" ? u.heading : 0}rad)`;
        continue;
      }
      if (u.kind !== "gun" && now > u.nextThink) think(u, now);
      const enemy = nearestEnemy(u, u.range);
      u.engaging = enemy;
      let moving = false;
      if (enemy) {
        const aim = angleTo(u, enemy);
        if (u.kind === "gun") {
          u.turretAngle = turn(u.turretAngle, aim, dt * 0.8);
          if (now > u.nextFire && Math.abs(wrap(u.turretAngle - aim)) < 0.1) fire(u, enemy, now);
          else if (!u.status.startsWith("Firing")) u.status = `Laying on ${enemy.title.replace(/ Division$/, "")}`;
        } else {
          u.status = `Engaging ${enemy.kind === "inf" ? enemy.title.replace(/ Division$/, "") : enemy.kind === "gun" ? enemy.unit : enemy.title}`;
          if (u.kind === "tank" && u.fixed) {
            // Casemate guns: the whole vehicle turns to aim.
            u.heading = turn(u.heading, aim, dt * 0.9);
            if (now > u.nextFire && Math.abs(wrap(u.heading - aim)) < 0.08) fire(u, enemy, now);
          } else if (u.kind === "tank") {
            u.turretAngle = turn(u.turretAngle, wrap(aim - u.heading), dt * 1.2);
            if (now > u.nextFire && Math.abs(wrap(u.heading + u.turretAngle - aim)) < 0.08) fire(u, enemy, now);
          } else if (now > u.nextFire) fire(u, enemy, now);
        }
      } else if (u.kind === "tank") {
        u.turretAngle = turn(u.turretAngle, 0, dt * 0.6);
      } else if (u.kind === "gun") {
        u.status = "Laid and waiting for targets";
      }
      if (u.goal && !enemy && u.kind !== "gun") {
        const d = dist(u, u.goal);
        // Once there, stay put unless pushed well away (no shuffling back and forth).
        if (u.arrived && d > 0.04) u.arrived = false;
        if (!u.arrived && d < 0.008) u.arrived = true;
        if (!u.arrived) {
          const want = angleTo(u, u.goal);
          if (u.kind === "tank") {
            u.heading = turn(u.heading, want, dt * 1.2);
            const align = Math.max(0, Math.cos(wrap(want - u.heading)));
            u.x += Math.cos(u.heading) * u.speed * align * align * dt;
            u.y += Math.sin(u.heading) * u.speed * align * align * dt;
          } else {
            u.heading = want;
            u.x += Math.cos(want) * u.speed * dt;
            u.y += Math.sin(want) * u.speed * dt;
          }
          moving = true;
          if (u.objective) u.status = u.objective.owner === u.side ? `Reinforcing ${u.objective.name}` : `Advancing on ${u.objective.name}`;
        } else if (u.objective) {
          u.status = u.objective.owner === u.side ? `Holding ${u.objective.name}` : `Assaulting ${u.objective.name}`;
        }
      }
      u.el.toggleAttribute("data-engaged", !!enemy);
      if (u.kind === "inf") u.el.toggleAttribute("data-moving", moving);
    }

    separate();

    for (const u of units) {
      if (!u.alive) continue;
      const p = px(u);
      if (u.kind === "tank") {
        u.turret?.setAttribute("transform", `rotate(${((u.turretAngle * 180) / Math.PI).toFixed(1)})`);
        u.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${u.heading.toFixed(3)}rad)`;
      } else if (u.kind === "gun") {
        u.turret?.setAttribute("transform", `rotate(${((u.turretAngle * 180) / Math.PI).toFixed(1)})`);
        u.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      } else {
        u.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        // The squad files along behind the symbol while on the move.
        const moving = u.el.hasAttribute("data-moving");
        u.trail.unshift({ x: u.x, y: u.y });
        if (u.trail.length > 60) u.trail.length = 60;
        const dots = u.el.querySelectorAll<HTMLElement>(".squad i");
        dots.forEach((dot, i) => {
          const tp = u.trail[Math.min(u.trail.length - 1, (i + 1) * 9)] ?? u;
          const spread = moving ? 0 : 1;
          const dx = (tp.x - u.x) * F.s + spread * Math.cos(i * 1.3) * 9;
          const dy = (tp.y - u.y) * F.s + spread * Math.sin(i * 1.3) * 6 + 4;
          dot.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        });
      }
    }

    // Objectives change hands when one side holds them uncontested.
    for (const o of objectives) {
      let a = 0;
      let b = 0;
      for (const u of units) if (u.alive && u.kind !== "gun" && dist(u, o) < CAPTURE_RADIUS) u.side === A ? a++ : b++;
      o.contested = a > 0 && b > 0;
      const rate = 0.11 * dt;
      if (a && !b) o.control = Math.min(1, o.control + rate * Math.min(a, 2));
      else if (b && !a) o.control = Math.max(0, o.control - rate * Math.min(b, 2));
      if (o.control >= 1 && o.owner !== A) {
        o.owner = A;
        report(`${sides[0].name} capture ${o.name}`, A);
        o.el.animate([{ scale: "1.6" }, { scale: "1" }], { duration: 600, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      } else if (o.control <= 0 && o.owner !== B) {
        o.owner = B;
        report(`${sides[1].name} capture ${o.name}`, B);
        o.el.animate([{ scale: "1.6" }, { scale: "1" }], { duration: 600, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
      }
      const p = px(o);
      o.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      o.el.style.setProperty("--ctl", `${(o.control * 360).toFixed(1)}deg`);
      o.el.style.setProperty("--own", sideOf(o.owner).color);
      o.el.style.setProperty("--a", sides[0].color);
      o.el.style.setProperty("--b", sides[1].color);
      o.el.toggleAttribute("data-contested", o.contested || (o.control > 0 && o.control < 1));
    }
    pushScore();

    // The fleet steams slowly up and down its own stretch of the line and shells enemy positions.
    for (const s of ships) {
      const half = s.w / 2 / F.s / (fleetLength || 1);
      const lo = s.lane[0] + half;
      const hi = s.lane[1] - half;
      let t = s.t;
      if (lo >= hi) t = (s.lane[0] + s.lane[1]) / 2;
      else {
        t += (s.dir * s.speed * dt) / (fleetLength || 1);
        if (t < lo) {
          t = lo;
          s.dir = 1;
        }
        if (t > hi) {
          t = hi;
          s.dir = -1;
        }
      }
      s.t = t;
      const q = fleetPoint(t);
      // Rows sit either side of the line, far enough apart for the largest hull.
      const off = (s.row * 16) / F.s;
      s.x = q.x - Math.sin(fleetAngle) * off;
      s.y = q.y + Math.cos(fleetAngle) * off;
      const p = px(s);
      s.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${fleetAngle.toFixed(3)}rad) scaleX(${s.dir})`;
      if (now > s.nextFire) {
        // Enemy craft close to the fleet come first.
        const craft = movers.filter((m) => m.kind === "vessel" && m.alive && foe(m.side, A) && dist(m, s) < 0.4);
        if (craft.length) {
          s.nextFire = now + rand(6000, 9000);
          const v = pick(craft);
          shellHit(fx, p, 24);
          window.setTimeout(() => {
            if (stopped || !v.alive) return;
            shellHit(fx, px({ x: v.x + rand(-0.006, 0.006), y: v.y + rand(-0.006, 0.006) }), 36);
            if (Math.random() < 0.55) damageMover(v, 35, s.name);
          }, 900);
          if (Math.random() < 0.3) report(`${s.name} engages ${v.title}`, A);
          continue;
        }
        s.nextFire = now + rand(13000, 21000);
        const targets = units.filter((u) => u.alive && foe(u.side, A) && dist(u, s) < 0.7);
        if (!targets.length) continue;
        const t = pick(targets);
        const aim = { x: t.x + rand(-0.012, 0.012), y: t.y + rand(-0.012, 0.012) };
        const flash = { x: p.x + Math.cos(fleetAngle) * s.dir * (s.w * 0.25), y: p.y + Math.sin(fleetAngle) * s.dir * (s.w * 0.25) };
        shellHit(fx, flash, 30);
        window.setTimeout(() => shellHit(fx, { x: flash.x - Math.cos(fleetAngle) * s.dir * 18, y: flash.y - Math.sin(fleetAngle) * s.dir * 18 }, 26), 140);
        window.setTimeout(() => {
          if (stopped) return;
          artillery(fx, px(aim), shake());
          for (const u of units) if (u.alive && foe(u.side, A) && dist(u, aim) < 0.03) damage(u, u.kind === "inf" ? 34 : 30, `naval gunfire from ${s.name}`);
        }, 1600);
        if (Math.random() < 0.35) report(`${s.name} shells positions near ${nearestTown(aim)}`, A);
      }
    }

    // Landing craft run in to the beaches.
    for (const b of [...boats]) {
      const d = dist(b, b.to);
      if (d < 0.004) {
        b.land();
        const fade = b.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "forwards" });
        fade.onfinish = () => b.el.remove();
        boats.splice(boats.indexOf(b), 1);
        continue;
      }
      const a = angleTo(b, b.to);
      b.x += Math.cos(a) * 0.03 * dt;
      b.y += Math.sin(a) * 0.03 * dt;
      const p = px(b);
      b.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${a.toFixed(3)}rad)`;
    }

    // Aircraft.
    if (now > nextSortie && planes.length === 0) {
      sortie();
      nextSortie = now + rand(9000, 16000);
    }
    for (const pl of [...planes]) {
      const prev = { x: pl.x, y: pl.y };
      pl.x += pl.vx * dt;
      pl.y += pl.vy * dt;
      const p = px(pl);
      pl.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      pl.body.style.transform = `rotate(${pl.heading.toFixed(3)}rad)`;
      pl.shadow.style.transform = `translate(22px, 30px) rotate(${pl.heading.toFixed(3)}rad)`;
      const toTarget = dist(pl, pl.target);
      if (pl.mission !== "bomb" && !pl.struck && toTarget < 0.17) {
        // Guns: a stream of tracer onto the target as the fighter dives in.
        if (Math.random() < dt * 14) {
          const lead = px({ x: pl.x + Math.cos(pl.heading) * 0.02, y: pl.y + Math.sin(pl.heading) * 0.02 });
          const aim = px({ x: pl.target.x + rand(-0.01, 0.01), y: pl.target.y + rand(-0.01, 0.01) });
          tracers(fx, lead, aim, 2);
        }
        if (toTarget < 0.03) {
          pl.struck = true;
          const name = `${PLANE_INFO[pl.model].name}s`;
          for (const u of units) if (u.alive && foe(u.side, pl.side) && dist(u, pl.target) < 0.035) damage(u, u.kind === "inf" ? 30 : 22, name);
          hitMovers(pl.target, 0.05, pl.side, 45, name);
          spark(fx, px(pl.target));
          if (pl.mission === "attack" && pl.bombs > 0) {
            // Ground-attack aircraft release a bomb at the bottom of the dive.
            pl.bombs--;
            const drop = { ...pl.target };
            window.setTimeout(() => {
              if (stopped) return;
              artillery(fx, px(drop), shake());
              for (const u of units) if (u.alive && foe(u.side, pl.side) && dist(u, drop) < 0.03) damage(u, 34, name);
              hitMovers(drop, 0.045, pl.side, 60, name);
            }, 450);
          }
        }
      }
      if (pl.mission === "bomb" && pl.bombs > 0) {
        const along = (pl.x - pl.target.x) * Math.cos(pl.heading) + (pl.y - pl.target.y) * Math.sin(pl.heading);
        const prevAlong = (prev.x - pl.target.x) * Math.cos(pl.heading) + (prev.y - pl.target.y) * Math.sin(pl.heading);
        const release = -0.06 + (4 - pl.bombs) * 0.035 - 0.05;
        if (prevAlong < release && along >= release) {
          pl.bombs--;
          const drop = { x: pl.x + Math.cos(pl.heading) * 0.05, y: pl.y + Math.sin(pl.heading) * 0.05 };
          window.setTimeout(() => {
            if (stopped) return;
            artillery(fx, px(drop), shake());
            for (const u of units) if (u.alive && foe(u.side, pl.side) && dist(u, drop) < 0.035) damage(u, 40, "bombing");
            hitMovers(drop, 0.045, pl.side, 60, "bombing");
          }, 700);
        }
      }
      if (pl.home) {
        // Back to its airfield once the run is done (or missed), then it lands.
        const done = pl.mission === "bomb" ? pl.bombs === 0 : pl.struck;
        const missed = toTarget > 0.5 && dist(prev, pl.target) < toTarget;
        if (!pl.homing && toTarget > 0.12 && (done || missed)) {
          pl.homing = true;
          pl.status = `Returning to ${nearestTown(pl.home)}`;
        }
        if (pl.homing) {
          const left = dist(pl, pl.home);
          const sp = PLANE_INFO[pl.model].speed * (left < 0.12 ? 0.6 : 1);
          pl.heading = turn(pl.heading, angleTo(pl, pl.home), dt * (left < 0.12 ? 6 : 1.4));
          pl.vx = Math.cos(pl.heading) * sp;
          pl.vy = Math.sin(pl.heading) * sp;
          if (left < 0.012 || now - pl.born > 90000) {
            pl.el.remove();
            planes.splice(planes.indexOf(pl), 1);
          }
        }
      } else if (toTarget > 1.3 && dist(prev, pl.target) < toTarget) {
        // Gone once it is well past the target and still heading away.
        pl.el.remove();
        planes.splice(planes.indexOf(pl), 1);
      }
    }

    updateMovers(now, dt);
    reinforce(now);
  }

  let raf = 0;
  let last = performance.now();
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(stage);
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (visible && !paused && !document.hidden) update(now, dt);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  report(c.opening, A);
  pushScore();

  /* ------------------------------------------------------------- hover */
  let hovered: HTMLElement | null = null;
  function highlight(el: HTMLElement | null) {
    if (hovered === el) return;
    hovered?.classList.remove("hovered");
    el?.classList.add("hovered");
    hovered = el;
  }

  return {
    pick(p: P): PickInfo | null {
      const m = { x: (p.x - F.tx) / F.s, y: (p.y - F.ty) / F.s };
      const r = 20 / F.s;
      const near = <T extends P>(xs: T[], radius = r) => {
        let best: T | null = null;
        let d = radius;
        for (const x of xs) {
          const dd = dist(m, x);
          if (dd < d) {
            d = dd;
            best = x;
          }
        }
        return best;
      };
      const pl = near(planes, 26 / F.s);
      if (pl) {
        highlight(pl.el);
        return { title: PLANE_INFO[pl.model].name, subtitle: pl.unit, side: sideOf(pl.side).name, color: sideOf(pl.side).color, status: pl.status };
      }
      const u = near(units.filter((x) => x.alive));
      if (u) {
        highlight(u.el);
        return {
          title: u.title,
          subtitle: u.kind === "inf" ? `${u.unit}, infantry` : u.unit,
          side: sideOf(u.side).name,
          color: sideOf(u.side).color,
          status: u.status,
          strength: Math.max(0, u.hp / u.maxHp)
        };
      }
      let mv: Mover | null = null;
      let md = 18 / F.s;
      for (const x of movers) {
        if (!x.alive) continue;
        for (const q of x.at) {
          const dd = dist(m, q);
          if (dd < md) {
            md = dd;
            mv = x;
          }
        }
      }
      if (mv) {
        highlight(mv.el);
        return {
          title: mv.title,
          subtitle: mv.unit,
          side: sideOf(mv.side).name,
          color: sideOf(mv.side).color,
          status: mv.status,
          strength: Math.max(0, mv.hp / mv.maxHp)
        };
      }
      const b = near(boats, 14 / F.s);
      if (b) {
        highlight(b.el);
        return { title: c.fleet?.craft ?? "Landing craft", subtitle: craftInfo, side: sides[0].name, color: sides[0].color, status: `Carrying reinforcements to ${b.beach}` };
      }
      const s = near(ships, 46 / F.s);
      if (s) {
        highlight(s.el);
        return { title: s.name, subtitle: s.cls, side: sides[0].name, color: sides[0].color, status: "Bombarding enemy positions inland" };
      }
      const o = near(objectives, 24 / F.s);
      if (o) {
        highlight(o.el);
        const changing = o.control > 0 && o.control < 1;
        return {
          title: o.name,
          subtitle: "Objective",
          side: sideOf(o.owner).name,
          color: sideOf(o.owner).color,
          status: o.contested ? "Under attack" : changing ? "Changing hands" : `Held by ${sideOf(o.owner).name}`,
          control: o.control
        };
      }
      highlight(null);
      return null;
    },
    sides,
    setPaused(p: boolean) {
      paused = p;
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      for (const x of [...units, ...ships, ...boats, ...planes, ...movers]) x.el.remove();
      for (const o of objectives) o.el.remove();
    }
  };
}
