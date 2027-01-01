"use client";

/*
  The historical features on a battle map (spec §6): HQs, airfields, ports,
  depots, camps, strongpoints and towns, under the units.

  - The page sends only small items (lib/war/map-items.ts): kind, label,
    tone and position. The full feature (name, unit, dates, stocks, source,
    layout) loads from the scene's own chunk on the first hover, focus or
    select, or once the map is zoomed far enough to draw buildings.
  - Symbols and buildings are drawn to a canvas, again only when the map is
    fitted, zoomed or panned (the stage's --map-* variables or data-zoom
    change), never per frame: the features don't move.
  - Below 3x an installation is a symbol for its kind (its buildings too
    when they are already big enough to read); from 3x up its footprint is
    drawn in place: runways, taxiways, hangars, sheds and stacks. HQs keep a
    flag in their force's colour.
  - Features on one point fan out onto a small ring round it, with a
    hairline back to the true point, so each has its own target.
  - Each feature in view is a small button carrying its label (priority 1,
    3 for towns, 5 for an objective it shares a name with; see
    components/declutter.ts). Hover (mouse) or focus shows a tooltip; click,
    Enter, Space or a tap opens the inset: the installation's layout drawn
    from its own data, with scale bar, north arrow and the full entry. Escape
    or the close button closes it and gives focus back to the button. The
    buttons are one tab stop; the arrow keys move between those in view.
*/
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type Ref } from "react";
import { createPortal } from "react-dom";
import { projector } from "@/lib/campaigns";
import { formatDate, formatSpan } from "@/lib/war/dates";
import type { Tone } from "@/lib/war/forces";
import { FEATURE_KIND_LABEL, RUNWAY_WIDTH, hasLayout, isHq, layoutFor, offset } from "@/lib/war/layout";
import { fanOut, inView, mercatorProject, scaleLength, type MapItem, type MapProjection, type Pt, type Shape } from "@/lib/war/map-items";
import { setPlans } from "./declutter";
import { SCENE_INDEX } from "@/lib/war/scenes/index.generated";
import { sceneFeatures } from "@/lib/war/operational";
import type { Building, BuildingKind, LonLat, MapFeature } from "@/lib/war/types";

/** Lon/lat to the map's own units, for either kind of map (map-items.ts). */
function projectFn(p: MapProjection): (ll: LonLat) => Pt {
  if (p.kind === "mercator") return (ll) => mercatorProject(p, ll);
  const proj = projector({ bbox: p.bbox } as Parameters<typeof projector>[0]);
  return (ll) => proj.project(ll);
}

/** A point at the map's middle, to measure metres there. */
const midOf = (p: MapProjection): LonLat => (p.kind === "mercator" ? p.mid : [(p.bbox.lon0 + p.bbox.lon1) / 2, (p.bbox.lat0 + p.bbox.lat1) / 2]);

/** Phone widths, where the inset is a bottom sheet over the page (globals.css). */
const SHEET = "(max-width: 39.99rem)";
/** An inset shown as a bottom sheet on the body: the map's theme and colours it carries; null inline. */
type Sheet = { theme: string | null; vars: CSSProperties } | null;

/** Below 3x zoom, a layout smaller than this on screen (px) is drawn as a symbol only; between this and SYMBOL_TOO it gets both. */
const MIN_LAYOUT_PX = 18;
const SYMBOL_TOO_PX = 44;
/** From this zoom up, installations are drawn as their footprints, not symbols. */
const FOOTPRINT_ZOOM = 3;
/** A town label gives way to a feature of the same name this close to it on screen (px): the two read as one place. Farther apart, the feature's label gives way to the town's. */
const SAME_PLACE_PX = 64;

type View = { s: number; tx: number; ty: number; W: number; H: number; k: number };

function readView(stage: HTMLElement): View {
  return {
    s: parseFloat(stage.style.getPropertyValue("--map-s")) || 1,
    tx: parseFloat(stage.style.getPropertyValue("--map-tx")) || 0,
    ty: parseFloat(stage.style.getPropertyValue("--map-ty")) || 0,
    W: stage.clientWidth,
    H: stage.clientHeight,
    k: Number(stage.dataset.zoom) || 1
  };
}

const sameView = (a: View | null, b: View) => !!a && a.s === b.s && a.tx === b.tx && a.ty === b.ty && a.W === b.W && a.H === b.H && a.k === b.k;

type Placed = { pos: Pt[]; off: Pt[]; shown: boolean[] };

/** Where each item is on screen, its fan-out offset, and whether it is in view. */
function place(items: readonly MapItem[], v: View): Placed {
  const pos = items.map((it) => ({ x: v.tx + it.gx * v.s, y: v.ty + it.gy * v.s }));
  const off = fanOut(
    pos,
    items.map((it) => it.kind === "town")
  );
  const shown = pos.map((p, i) => inView({ x: p.x + off[i].x, y: p.y + off[i].y }, v.W, v.H));
  return { pos, off, shown };
}

function dates(f: MapFeature): string {
  if (f.from && f.to) return formatSpan(f.from, f.to);
  if (f.from) return `From ${formatDate(f.from)}`;
  if (f.to) return `Until ${formatDate(f.to)}`;
  return "Throughout the campaign";
}

const STOCK: Record<string, string> = {
  fuel: "fuel",
  ammunition: "ammunition",
  rations: "rations",
  engineer: "engineer stores",
  medical: "medical stores",
  vehicles: "vehicles"
};

/* ----------------------------------------------------------------- canvas */

/** Reads a CSS colour from the stage, resolved to something canvas understands. */
function cssColor(probe: HTMLElement, value: string, fallback: string): string {
  probe.style.color = fallback;
  probe.style.color = value;
  return getComputedStyle(probe).color || fallback;
}

type Palette = { ink: string; land: string; runway: string; building: string; tones: Record<Tone, string> };

function palette(stage: HTMLElement): Palette {
  const probe = document.createElement("span");
  probe.style.display = "none";
  stage.appendChild(probe);
  const dark = stage.closest('[data-theme="dark"]') !== null;
  const v = (name: string) => getComputedStyle(stage).getPropertyValue(name).trim();
  const tones = Object.fromEntries(
    (["allied", "axis", "resistance", "civilian", "neutral", "violet", "ochre"] as Tone[]).map((t) => [t, cssColor(probe, v(`--tone-${t}`), dark ? "#ccc" : "#555")])
  ) as Record<Tone, string>;
  const p: Palette = {
    ink: cssColor(probe, v("--nm-ink"), dark ? "#9fb3b5" : "#3a3a3a"),
    land: cssColor(probe, v("--nm-land"), dark ? "#1a2a2a" : "#e4dfc8"),
    runway: dark ? "#8a836f" : "#a89f8a",
    building: dark ? "#9aa39a" : "#7d7563",
    tones
  };
  probe.remove();
  return p;
}

/** Footprints drawn as a line only (a label inside one, clear of its line, stays readable). */
const OUTLINE_ONLY: BuildingKind[] = ["dispersal", "wire", "rail_siding"];

/** Draws the layer; returns the footprints it drew on screen, for declutter to keep labels off. */
function draw(canvas: HTMLCanvasElement, stage: HTMLElement, projection: MapProjection, v: View, items: readonly MapItem[], placed: Placed, layouts: (id: string) => Building[]): Shape[] {
  const plans: Shape[] = [];
  const { W, H } = v;
  if (!W || !H) return plans;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return plans;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const project = projectFn(projection);
  const px = (ll: LonLat) => {
    const q = project(ll);
    return { x: v.tx + q.x * v.s, y: v.ty + q.y * v.s };
  };
  const pal = palette(stage);
  const footprints = v.k >= FOOTPRINT_ZOOM - 1e-6;

  items.forEach((item, i) => {
    if (item.kind === "town") return; // towns are DOM dots, like the scene's own
    const c = placed.pos[i];
    if (c.x < -400 || c.y < -400 || c.x > W + 400 || c.y > H + 400) return;
    const colour = item.tone ? pal.tones[item.tone] : pal.ink;
    let extent = 0;
    const shapes = layouts(item.id).map((b) => {
      const pts = b.outline.map(px);
      for (const p of pts) extent = Math.max(extent, Math.abs(p.x - c.x), Math.abs(p.y - c.y));
      return { b, pts };
    });
    const showLayout = shapes.length > 0 && extent * 2 >= (footprints ? 6 : MIN_LAYOUT_PX);
    if (showLayout)
      for (const { b, pts } of shapes) {
        building(ctx, b.kind, pts, colour, pal);
        plans.push({ pts, filled: !OUTLINE_ONLY.includes(b.kind) });
      }
    const symbolToo = !showLayout || (!footprints && extent * 2 < SYMBOL_TOO_PX) || isHq(item);
    if (!symbolToo) return;
    const d = placed.off[i];
    const at = { x: c.x + d.x, y: c.y + d.y };
    if (d.x || d.y) {
      // A hairline back to the true point, and the point itself.
      ctx.save();
      ctx.setLineDash([]);
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = pal.ink;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(at.x, at.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    symbol(ctx, item, at.x, at.y, colour, pal);
  });
  return plans;
}

function building(ctx: CanvasRenderingContext2D, kind: BuildingKind, pts: Pt[], colour: string, pal: Palette) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  switch (kind) {
    case "runway":
    case "taxiway":
      ctx.fillStyle = pal.runway;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.globalAlpha = 0.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (kind === "runway") {
        // Centre line along the long axis.
        const [a, b, c, d] = pts;
        if (pts.length === 4 && Math.hypot(b.x - a.x, b.y - a.y) > 30) {
          ctx.beginPath();
          ctx.moveTo((a.x + d.x) / 2, (a.y + d.y) / 2);
          ctx.lineTo((b.x + c.x) / 2, (b.y + c.y) / 2);
          ctx.strokeStyle = "rgba(255,255,255,0.8)";
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      break;
    case "dispersal":
    case "wire":
    case "rail_siding":
      ctx.strokeStyle = pal.ink;
      ctx.globalAlpha = 0.7;
      if (kind === "wire") ctx.setLineDash([2, 3]);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
      break;
    case "casemate":
    case "gun_pit":
      ctx.fillStyle = pal.building;
      ctx.fill();
      ctx.strokeStyle = colour;
      ctx.stroke();
      break;
    default:
      ctx.fillStyle = pal.building;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.globalAlpha = 0.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
  }
}

/** A small map symbol for a feature's kind, in its force's colour. */
function symbol(ctx: CanvasRenderingContext2D, f: MapItem, x: number, y: number, colour: string, pal: Palette) {
  ctx.save();
  ctx.translate(x, y);
  ctx.setLineDash([]);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  const halo = () => {
    ctx.lineWidth = 3;
    ctx.strokeStyle = pal.land;
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = colour;
  };
  if (isHq(f)) {
    // A flag on a staff; bigger for higher echelons.
    const h = f.kind === "army_hq" ? 15 : f.kind === "corps_hq" ? 13 : 11;
    const w = h * 0.75;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -h);
    halo();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(0, -h, w, h * 0.5);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = pal.land;
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.beginPath();
  switch (f.kind) {
    case "airfield":
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      halo();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      break;
    case "port":
    case "naval_base":
      // An anchor.
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 6);
      ctx.moveTo(-4, -4);
      ctx.lineTo(4, -4);
      ctx.moveTo(-6, 2);
      ctx.quadraticCurveTo(0, 9, 6, 2);
      halo();
      ctx.stroke();
      break;
    case "depot":
      // A stack of crates.
      ctx.rect(-6, -1, 5.5, 5.5);
      ctx.rect(0.5, -1, 5.5, 5.5);
      ctx.rect(-2.75, -6.5, 5.5, 5.5);
      halo();
      ctx.fill();
      ctx.strokeStyle = pal.land;
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
    case "camp":
    case "army_base":
    case "pow_camp":
      ctx.moveTo(-7, 5);
      ctx.lineTo(0, -6);
      ctx.lineTo(7, 5);
      ctx.closePath();
      halo();
      ctx.stroke();
      if (f.kind === "pow_camp") {
        ctx.beginPath();
        ctx.moveTo(-3, 1);
        ctx.lineTo(3, 1);
        ctx.stroke();
      }
      break;
    case "field_hospital":
      ctx.rect(-2, -7, 4, 14);
      ctx.rect(-7, -2, 14, 4);
      halo();
      ctx.fill();
      break;
    case "rail_yard":
      ctx.moveTo(-8, -2);
      ctx.lineTo(8, -2);
      ctx.moveTo(-8, 2);
      ctx.lineTo(8, 2);
      halo();
      ctx.stroke();
      break;
    case "strongpoint":
    case "bunker":
    case "flak_site":
      // A casemate: a half disc with its gun port toward the line of fire.
      ctx.rotate(((f.b ?? 0) * Math.PI) / 180);
      ctx.arc(0, 2, 6, Math.PI, 0);
      ctx.closePath();
      halo();
      ctx.fill();
      break;
    case "radar":
      ctx.moveTo(0, 6);
      ctx.lineTo(0, -4);
      ctx.moveTo(-5, -7);
      ctx.quadraticCurveTo(0, -1, 5, -7);
      halo();
      ctx.stroke();
      break;
    default:
      // Landmarks: a diamond.
      ctx.moveTo(0, -6);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      halo();
      ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ layer */

export function FeatureLayer({ sceneId, projection: proj, items: given }: { sceneId: string; projection: MapProjection; items: MapItem[] }) {
  // The parent may hand over equal items (or projection) anew on each render: keep them while their content is the same,
  // so the canvas and the labels are redone only when the view or the items really change.
  const itemsKey = JSON.stringify(given);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => given, [itemsKey]);
  const projKey = JSON.stringify(proj);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const projection = useMemo(() => proj, [projKey]);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const insetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const uid = useRef(`f${Math.random().toString(36).slice(2, 8)}`).current;
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [view, setView] = useState<View | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [inset, setInset] = useState<string | null>(null);
  const [roving, setRoving] = useState<string | null>(null);

  // The full features, from the scene's chunk, loaded once when first needed.
  const details = useRef<Map<string, MapFeature> | null>(null);
  const loading = useRef<Promise<void> | null>(null);
  const [loaded, setLoaded] = useState(0);
  // The chunk failed to load (offline, a new deploy): the tooltip and inset say so, and the next hover, focus or select tries again.
  const [failed, setFailed] = useState(false);
  const failedRef = useRef(false);
  /** `auto`: a load the view asks for (zoomed in), not the visitor; after a failure only the visitor retries. */
  const load = useCallback((auto = false) => {
    if (details.current || loading.current || (auto && failedRef.current)) return;
    const entry = SCENE_INDEX[sceneId];
    if (!entry) return;
    failedRef.current = false;
    setFailed(false);
    loading.current = entry
      .load()
      .then((m) => {
        // A battle's own features, or an operational or command scene's HQs and bases (lib/war/operational.ts).
        const fs = sceneFeatures(m.default);
        details.current = new Map(fs.map((f) => [f.id, f]));
        setLoaded((n) => n + 1);
      })
      .catch(() => {
        loading.current = null;
        failedRef.current = true;
        setFailed(true);
      });
  }, [sceneId]);
  const layoutCache = useRef(new Map<string, Building[]>());
  const layouts = useCallback((id: string) => {
    const f = details.current?.get(id);
    if (!f) return [];
    let l = layoutCache.current.get(id);
    if (!l) layoutCache.current.set(id, (l = layoutFor(f)));
    return l;
  }, []);

  // Follow the stage: every fit, zoom or pan changes its style or data-zoom.
  useLayoutEffect(() => {
    const stage = rootRef.current?.closest<HTMLElement>(".map-stage");
    if (!stage) return;
    const update = () => {
      const v = readView(stage);
      setView((old) => (sameView(old, v) ? old : v));
    };
    update();
    const mo = new MutationObserver(update);
    mo.observe(stage, { attributes: true, attributeFilter: ["style", "data-zoom"] });
    const ro = new ResizeObserver(update);
    ro.observe(stage);
    // The stage clips its overflow (globals.css); where a browser still lets something scroll it, put it back.
    const unscroll = () => {
      if (stage.scrollLeft || stage.scrollTop) stage.scrollTo(0, 0);
    };
    stage.addEventListener("scroll", unscroll);
    return () => {
      mo.disconnect();
      ro.disconnect();
      stage.removeEventListener("scroll", unscroll);
    };
  }, []);

  const placed = useMemo(() => (view ? place(items, view) : null), [items, view]);

  // Metres to screen px at this view, to know when buildings are worth loading and drawing.
  const pxPerMetre = useMemo(() => {
    if (!view) return 0;
    const project = projectFn(projection);
    const mid = midOf(projection);
    return ((project(offset(mid, 1000, 0)).x - project(mid).x) * view.s) / 1000;
  }, [projection, view]);

  // Draw, settle the shared labels, and tell the map to place its labels again, once per change.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const stage = rootRef.current?.closest<HTMLElement>(".map-stage");
    if (!canvas || !stage || !view || !placed) return;
    if (view.k >= 2 || items.some((it) => it.m && it.m * pxPerMetre >= MIN_LAYOUT_PX)) load(true);
    setPlans(stage, draw(canvas, stage, projection, view, items, placed, layouts));
    items.forEach((it, i) => {
      if (!it.town) return;
      const town = stage.querySelector<HTMLElement>(`.nm-town[data-town="${it.town.id}"]`);
      if (!town) return;
      const tx = view.tx + parseFloat(town.style.getPropertyValue("--gx")) * view.s;
      const ty = view.ty + parseFloat(town.style.getPropertyValue("--gy")) * view.s;
      const p = { x: placed.pos[i].x + placed.off[i].x, y: placed.pos[i].y + placed.off[i].y };
      // One label for the pair: the feature's when the two meet on screen, the town's when they lie apart.
      const close = placed.shown[i] && Math.hypot(p.x - tx, p.y - ty) < SAME_PLACE_PX;
      town.toggleAttribute("data-dupe", close);
      buttons.current.get(it.id)?.toggleAttribute("data-dupe", !close);
    });
    stage.dispatchEvent(new Event("nm-features"));
  }, [projection, view, placed, items, loaded, layouts, load, pxPerMetre]);

  // After a pan or zoom: an inset whose place has left the view closes, and focus that sat on a
  // button now gone (or in that inset) moves to the first place in view, else the map itself.
  const lastFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!placed) return;
    const shown = (id: string) => placed.shown[items.findIndex((it) => it.id === id)] === true;
    const fallback = () => {
      const first = items.find((_, i) => placed.shown[i]);
      const target = (first && buttons.current.get(first.id)) || rootRef.current?.closest<HTMLElement>(".map-stage");
      if (first) setRoving(first.id);
      target?.focus({ preventScroll: true });
    };
    if (inset && !shown(inset)) {
      const had = insetRef.current?.contains(document.activeElement) ?? false;
      setInset(null);
      if (had) fallback();
      return;
    }
    if (lastFocus.current && !shown(lastFocus.current) && (!document.activeElement || document.activeElement === document.body)) {
      lastFocus.current = null;
      fallback();
    }
  }, [placed, items, inset]);

  // A tap or click outside the inset closes it.
  useEffect(() => {
    if (!inset) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || insetRef.current?.contains(t) || t.closest(".nm-feature")) return;
      setInset(null);
    };
    document.addEventListener("pointerdown", down, true);
    return () => document.removeEventListener("pointerdown", down, true);
  }, [inset]);

  // On a phone the inset is a bottom sheet over the page: it goes to the body, where no map's stacking can trap it,
  // carrying the map's colours with it.
  const [sheet, setSheet] = useState<Sheet>(null);
  const sheetNow = useCallback((): Sheet => {
    const stage = rootRef.current?.closest<HTMLElement>(".map-stage");
    if (!stage || !window.matchMedia(SHEET).matches) return null;
    const cs = getComputedStyle(stage);
    const vars = Object.fromEntries(["--nm-land", "--nm-ink", "--nm-sea", "--nm-runway", "--nm-building"].map((v) => [v, cs.getPropertyValue(v).trim()]));
    return { theme: stage.closest("[data-theme]")?.getAttribute("data-theme") ?? null, vars: vars as CSSProperties };
  }, []);
  // Decided in the same update that opens the inset (below), so it is never inserted inline first;
  // this only follows the width changing while it is open.
  useEffect(() => {
    if (!inset) return;
    const mq = window.matchMedia(SHEET);
    const update = () => setSheet(sheetNow());
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [inset, sheetNow]);

  // The inset takes focus when it opens.
  useEffect(() => {
    if (inset) closeRef.current?.focus({ preventScroll: true });
  }, [inset, sheet]);

  const visible = items.filter((_, i) => !placed || placed.shown[i]);
  const current = roving && visible.some((it) => it.id === roving) ? roving : visible[0]?.id;

  const focusItem = (id: string) => {
    setRoving(id);
    buttons.current.get(id)?.focus({ preventScroll: true });
  };
  const closeInset = (refocus: boolean) => {
    const id = inset;
    setInset(null);
    if (refocus && id) buttons.current.get(id)?.focus({ preventScroll: true });
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const n = visible.length;
    const i = visible.findIndex((it) => it.id === id);
    let to = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = (i - 1 + n) % n;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else if (e.key === "Escape") {
      setTip(null);
      setInset(null);
      return;
    }
    if (to < 0) return;
    e.preventDefault();
    e.stopPropagation();
    focusItem(visible[to].id);
  };

  const tipIndex = tip ? items.findIndex((it) => it.id === tip) : -1;
  const tipItem = tipIndex >= 0 && !inset ? items[tipIndex] : null;
  const insetItem = inset ? items.find((it) => it.id === inset) : undefined;

  return (
    <div ref={rootRef} className="nm-features pointer-events-none absolute inset-0">
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0" />
      <div role="group" aria-label="Historical places on the map" className="pointer-events-none absolute inset-0">
        {items.map((item, i) => {
          if (placed && !placed.shown[i]) return null;
          const town = item.kind === "town";
          const named = !item.onTown;
          const d = placed?.off[i];
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) buttons.current.set(item.id, el);
                else buttons.current.delete(item.id);
              }}
              type="button"
              tabIndex={item.id === current ? 0 : -1}
              data-label={named ? String(item.prio) : undefined}
              data-flippable={named ? "" : undefined}
              data-kind={item.kind}
              data-tone={item.tone ?? undefined}
              className={`geo nm-feature${town ? " nm-feature-town" : ""}`}
              style={{ "--gx": item.gx, "--gy": item.gy, ...(d && (d.x || d.y) ? { "--dx": `${d.x.toFixed(1)}px`, "--dy": `${d.y.toFixed(1)}px` } : {}) } as CSSProperties}
              aria-label={`${item.name}, ${FEATURE_KIND_LABEL[item.kind].toLowerCase()}`}
              aria-describedby={tipItem?.id === item.id ? `${uid}-tip` : undefined}
              aria-expanded={inset === item.id}
              aria-controls={inset === item.id ? `${uid}-inset` : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                load();
                setTip(item.id);
              }}
              onPointerLeave={(e) => {
                // A touch "leaves" as soon as the finger lifts: only a mouse hides the tooltip by moving away.
                if (e.pointerType !== "mouse") return;
                setTip((t) => (t === item.id ? null : t));
              }}
              onFocus={() => {
                lastFocus.current = item.id;
                load();
                setRoving(item.id);
                setTip(item.id);
              }}
              onBlur={(e) => {
                // A blur while the button is still on the map is the visitor moving on: forget it. Only a
                // button taken out of view (gone from the DOM) leaves focus to be put back (see above).
                if (e.relatedTarget || e.currentTarget.isConnected) lastFocus.current = null;
                setTip((t) => (t === item.id ? null : t));
              }}
              onClick={() => {
                load();
                setTip(null);
                setSheet(sheetNow());
                setInset((x) => (x === item.id ? null : item.id));
              }}
              onKeyDown={(e) => onKey(e, item.id)}
            >
              <span className="nm-feature-dot" data-dot />
              {named && (
<span className="nm-feature-name">{item.name}</span>
              )}
            </button>
          );
        })}
      </div>
      {tipItem && placed && view && (
        <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          <Tooltip id={`${uid}-tip`} item={tipItem} f={details.current?.get(tipItem.id)} failed={failed} at={{ x: placed.pos[tipIndex].x + placed.off[tipIndex].x, y: placed.pos[tipIndex].y + placed.off[tipIndex].y }} view={view} />
        </div>
      )}
      {insetItem &&
        (() => {
          const el = (
            <Inset
              ref={insetRef}
              closeRef={closeRef}
              id={`${uid}-inset`}
              item={insetItem}
              f={details.current?.get(insetItem.id)}
              failed={failed}
              sheet={sheet}
              onClose={() => closeInset(true)}
            />
          );
          return sheet ? createPortal(el, document.body) : el;
        })()}
    </div>
  );
}

/* ---------------------------------------------------------------- tooltip */

function Facts({ item, f, failed }: { item: MapItem; f: MapFeature | undefined; failed: boolean }) {
  if (!f) return <p className="mt-1 text-[0.8rem] text-muted">{failed ? "Details could not load. Hover, focus or select the place again to retry." : "Loading details…"}</p>;
  return (
    <>
      <p className="mt-1 text-[0.8rem]">{dates(f)}</p>
      {f.stocks?.length ? <p className="text-[0.8rem]">Stocks: {f.stocks.map((s) => STOCK[s] ?? s).join(", ")}</p> : null}
      {f.schematic && hasLayout(f.kind) && <p className="text-[0.8rem]">Layout schematic</p>}
      {item.town && <p className="text-[0.8rem]">One label on the map with the place {item.town.name}</p>}
      <p className="mt-1.5 text-[0.72rem] leading-snug text-muted">Source: {f.source}</p>
    </>
  );
}

function Heading({ item, f, id }: { item: MapItem; f: MapFeature | undefined; id?: string }) {
  return (
    <>
      <p className="flex items-center gap-2">
        {item.tone && <span className="tone-dot size-2.5 flex-none rounded-full" data-tone={item.tone} style={{ background: "var(--c)" }} aria-hidden />}
        <span id={id} className="font-display text-lg leading-tight">
          {f?.name ?? item.name}
        </span>
      </p>
      <p className="text-[0.8rem] text-muted">
        {FEATURE_KIND_LABEL[item.kind]}
        {f?.unit ? ` · ${f.unit}` : ""}
      </p>
    </>
  );
}

function Tooltip({ id, item, f, failed, at, view }: { id: string; item: MapItem; f: MapFeature | undefined; failed: boolean; at: Pt; view: View }) {
  return (
    <div
      id={id}
      role="tooltip"
      className="map-card nm-feature-tip absolute w-72 max-w-[calc(100%-16px)] rounded-[3px] border border-line bg-raised/95 px-3.5 py-2.5 shadow-[0_14px_34px_-16px_rgb(0_0_0/0.7)]"
      style={{
        left: at.x > view.W - 300 ? Math.max(8, at.x - 300) : at.x + 14,
        ...(at.y > view.H * 0.55 ? { bottom: Math.max(8, view.H - at.y + 12) } : { top: Math.max(8, at.y + 12) })
      }}
    >
      <Heading item={item} f={f} />
      <Facts item={item} f={f} failed={failed} />
    </div>
  );
}

/* ------------------------------------------------------------------ inset */

const INSET_FILL: Partial<Record<BuildingKind, string>> = {
  runway: "var(--nm-runway)",
  taxiway: "var(--nm-runway)"
};

/** An installation's layout drawn from its own data, north up, with a scale bar and north arrow. */
function Plan({ f }: { f: MapFeature }) {
  const layout = layoutFor(f);
  if (!layout.length) return null;
  const [lon0, lat0] = f.at;
  const kx = 111_320 * Math.cos((lat0 * Math.PI) / 180);
  const local = (ll: LonLat) => ({ e: (ll[0] - lon0) * kx, n: (ll[1] - lat0) * 110_540 });
  const shapes = layout.map((b) => ({ b, pts: b.outline.map(local) }));
  let e0 = Infinity;
  let e1 = -Infinity;
  let n0 = Infinity;
  let n1 = -Infinity;
  for (const { pts } of shapes)
    for (const p of pts) {
      e0 = Math.min(e0, p.e);
      e1 = Math.max(e1, p.e);
      n0 = Math.min(n0, p.n);
      n1 = Math.max(n1, p.n);
    }
  const span = Math.max(e1 - e0, (n1 - n0) * 1.4, 60);
  const pad = span * 0.12;
  const w = span + pad * 2;
  const h = Math.max(n1 - n0, span / 1.4) + pad * 2.6;
  const cx = (e0 + e1) / 2;
  const cy = (n0 + n1) / 2;
  const x0 = cx - w / 2;
  const y0 = -cy - h / 2;
  const bar = scaleLength(span);
  const fs = w * 0.042;
  const named = new Map<string, number>();
  for (const { b } of shapes) if (b.name) named.set(b.name, (named.get(b.name) ?? 0) + 1);
  return (
    <svg viewBox={`${x0} ${y0} ${w} ${h}`} className="nm-inset-plan mt-2 w-full" role="img" aria-label={`Plan of ${f.name}: ${[...named.keys()].join(", ")}`}>
      <rect x={x0} y={y0} width={w} height={h} className="nm-inset-ground" />
      {shapes.map(({ b, pts }, i) => {
        const d = pts.map((p, j) => `${j ? "L" : "M"}${p.e.toFixed(1)},${(-p.n).toFixed(1)}`).join("") + "Z";
        const outline = OUTLINE_ONLY.includes(b.kind);
        return (
          <path
            key={i}
            d={d}
            data-k={b.kind}
            fill={outline ? "none" : (INSET_FILL[b.kind] ?? "var(--nm-building)")}
            stroke="var(--nm-ink)"
            strokeWidth={outline ? 1.2 : 0.8}
            strokeDasharray={b.kind === "wire" ? "3 3" : undefined}
            vectorEffect="non-scaling-stroke"
          >
            {b.name && <title>{b.name}</title>}
          </path>
        );
      })}
      {/* Scale bar, bottom left. */}
      <g className="nm-inset-scale">
        <path d={`M${x0 + pad},${y0 + h - pad * 0.9}h${bar}`} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path d={`M${x0 + pad},${y0 + h - pad * 0.9 - fs * 0.35}v${fs * 0.7}M${x0 + pad + bar},${y0 + h - pad * 0.9 - fs * 0.35}v${fs * 0.7}`} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <text x={x0 + pad + bar / 2} y={y0 + h - pad * 0.9 - fs * 0.6} fontSize={fs} textAnchor="middle">
          {bar >= 1000 ? `${bar / 1000} km` : `${bar} m`}
        </text>
      </g>
      {/* North arrow, top right. */}
      <g className="nm-inset-north" transform={`translate(${x0 + w - pad} ${y0 + pad * 1.2})`}>
        <path d={`M0,${-fs * 1.1}L${fs * 0.45},${fs * 0.5}L0,${fs * 0.2}L${-fs * 0.45},${fs * 0.5}Z`} />
        <text y={fs * 1.6} fontSize={fs} textAnchor="middle">
          N
        </text>
      </g>
    </svg>
  );
}

function Inset({
  ref,
  closeRef,
  id,
  item,
  f,
  failed,
  sheet,
  onClose
}: {
  ref: Ref<HTMLElement>;
  closeRef: Ref<HTMLButtonElement>;
  id: string;
  item: MapItem;
  f: MapFeature | undefined;
  failed: boolean;
  /** Set when it is a bottom sheet on the body: the map's theme and colours to carry. */
  sheet: Sheet;
  onClose: () => void;
}) {
  const title = `${id}-title`;
  return (
    <section
      ref={ref}
      id={id}
      role="dialog"
      aria-modal="false"
      aria-labelledby={title}
      className="nm-inset map-card pointer-events-auto"
      data-theme={sheet?.theme ?? undefined}
      style={sheet?.vars}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Heading item={item} f={f} id={title} />
        </div>
        <button ref={closeRef} type="button" className="nm-inset-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" fill="none" />
          </svg>
        </button>
      </div>
      {f && <Plan f={f} />}
      {f && !layoutFor(f).length && <p className="mt-1 text-[0.8rem] text-muted">Shown as a marker: no layout is drawn for {/^[aeiou]/i.test(FEATURE_KIND_LABEL[f.kind]) ? "an" : "a"} {FEATURE_KIND_LABEL[f.kind].toLowerCase()}.</p>}
      {f?.runways?.length ? (
        <ul className="mt-2 space-y-0.5 text-[0.78rem]">
          {f.runways.map((r, i) => (
            <li key={i}>
              Runway {r.note}
              {r.width ? "" : `; width not in the sources, drawn ${RUNWAY_WIDTH} m`}.
            </li>
          ))}
        </ul>
      ) : null}
      <Facts item={item} f={f} failed={failed} />
    </section>
  );
}
