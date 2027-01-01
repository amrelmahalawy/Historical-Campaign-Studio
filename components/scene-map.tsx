/*
  An operational, command, naval or air scene's map, drawn on the server
  (spec §11; plan Tasks 8b and 8c): land and lakes, rivers, a graticule,
  seas, regions and cities, and a poster of the first phase's ground (or
  air cover) so the page shows the map before any script arrives. The
  canvas renderer (scene-operational.ts, scene-command.ts, scene-naval.ts,
  scene-air.ts) draws over it once loaded, and the poster hides.

  Also works out, per phase, what the client (scene-theatre.tsx) shows
  without loading the scene: the HQs, bases and ports for the features
  layer; the battle, partisan and civilian markers, and the convoys, groups
  at sea, sinkings, raids and places bombed, each with its own dates and
  sourced text; and the operations' names for the screen-reader list.

  Drawn in the battle engine's map units (lib/campaigns.ts `projector` of
  the scene's bbox), so the stage's fit, the zoom, the features layer and
  the declutter work as on the battle maps.
*/
import type { CSSProperties } from "react";
import { formatDeg, projector, type Projector } from "@/lib/campaigns";
import type { Box } from "@/lib/landing/fit";
import { formatDate, formatSpan, startOf } from "@/lib/war/dates";
import { toneOf, type Tone } from "@/lib/war/forces";
import { FEATURE_KIND_LABEL, hasLayout, isHq, layoutSize } from "@/lib/war/layout";
import type { MapItem } from "@/lib/war/map-items";
import { coverAt, inPhase, lastOnOrBefore, phaseFeatures, phaseSpan, sceneFeatures } from "@/lib/war/operational";
import type { AirData, BattleKind, CivilianMarker, CommandData, LonLat, NavalData, NavalGroup, OperationalData, RecordMeta, Region, Scene } from "@/lib/war/types";

/** The data of the scenes drawn on a wide map (everything but the battle engine's tactical scenes). */
type WideData = OperationalData | CommandData | NavalData | AirData;

/** A battle, partisan action or civilian marker on one phase's map. */
export type SceneMarker = {
  id: string;
  kind: "battle" | "rail" | "road" | "ambush" | "refugees" | "evacuation" | "siege" | "bombed" | "convoy" | "group" | "sinking" | "raid" | "target";
  name: string;
  /** What it is, in words, where the kind alone does not say ("U-boat group", "battle group"). */
  what?: string;
  /** A short name shown on the map beside the marker (a battle's name, a convoy's, a raid's date). */
  label?: string;
  /** The date or dates, written out: always the marker's own, never the phase's. */
  when: string;
  text?: string;
  source?: string;
  /** A battle's record or review. */
  href?: string;
  tone: Tone | null;
  gx: number;
  gy: number;
  /** Which side of the marker its tooltip opens on (away from the map's nearer edge). */
  side: "l" | "r";
};

/** One phase as the client shows it. */
export type PhaseView = {
  date: string;
  /** The date written out, for the scrubber's label. */
  label: string;
  title: string;
  text: string;
  /** The map the ground (or the air cover) is traced from; empty when the phase has none. */
  source: string;
  markers: SceneMarker[];
  /** HQs and bases in place on the phase's date (feature-layer.tsx). */
  items: MapItem[];
  /** The operations the phase opens with, and the HQs in place, for the screen-reader list. */
  moves: string[];
  hqs: string[];
};

export type LegendEntry = { name: string; tone: Tone; kind: "ground" | "zone" | "route" | "civilian" | "convoy" | "path" | "stream" | "chain" };

const FRAME = {
  transform: "translate(calc(var(--map-tx) * 1px), calc(var(--map-ty) * 1px)) scale(var(--map-s))"
} as CSSProperties;

/** Graticule steps in degrees, finest first. */
const STEPS = [1, 2, 5, 10, 15, 20, 30];

const projectorOf = (bbox: Region): Projector => projector({ bbox } as Parameters<typeof projector>[0]);

function geoStyle(p: Projector, ll: LonLat): CSSProperties {
  const q = p.project(ll);
  return { "--gx": q.x.toFixed(4), "--gy": q.y.toFixed(4) } as CSSProperties;
}

function path(p: Projector, rings: readonly LonLat[][], close: boolean) {
  return rings
    .map(
      (r) =>
        r
          .map((ll, i) => {
            const q = p.project(ll);
            return `${i ? "L" : "M"}${q.x.toFixed(4)},${q.y.toFixed(4)}`;
          })
          .join("") + (close ? "Z" : "")
    )
    .join("");
}

/** The part of the map the stage opens on, in map units. */
export function sceneBox(scene: Scene): Box {
  const d = scene.data as WideData;
  const p = projectorOf(d.bbox);
  const v = d.view ?? d.bbox;
  const a = p.project([v.lon0, v.lat1]);
  const b = p.project([v.lon1, v.lat0]);
  return { x0: a.x, x1: b.x, y0: a.y, y1: b.y };
}

const slugOf = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "18 Aug": a raid's date on the map. */
const shortDate = (d: string) => `${Number(d.slice(8, 10))} ${MONTH_SHORT[Number(d.slice(5, 7)) - 1]}`;

/** The point `share` (0..1) of the way along a route, by length in degrees (where a raid's marker sits, over the sea). */
function along(route: readonly LonLat[], share: number): LonLat {
  const seg = route.slice(1).map((q, i) => Math.hypot(q[0] - route[i][0], q[1] - route[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * share;
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, left / seg[i]) : 0;
      return [route[i][0] + (route[i + 1][0] - route[i][0]) * t, route[i][1] + (route[i + 1][1] - route[i][1]) * t];
    }
    left -= seg[i];
  }
  return route[0];
}

const BATTLE_WHAT: Record<BattleKind, string> = { battle: "battle", raid: "raid", air: "air attack", occupation: "occupation", sabotage: "sabotage", surrender: "surrender" };
/** How the legend names each kind of civilian marker. */
const CIVILIAN_WORDS: Record<CivilianMarker["kind"], string> = { siege: "sieges", bombed: "places bombed", refugees: "refugees", evacuation: "evacuations" };
const GROUP_WHAT: Record<NavalGroup["kind"], string> = { uboats: "U-boat group", raider: "surface raider", carrier: "carrier group", battle: "battle group" };

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;

/** What each phase shows, worked out once on the server. */
export function scenePhases(scene: Scene, record: RecordMeta): PhaseView[] {
  const d = scene.data as WideData;
  const p = projectorOf(d.bbox);
  const mid = p.project([(d.bbox.lon0 + d.bbox.lon1) / 2, d.bbox.lat0]).x;
  const forces = new Map(record.forces.map((f) => [f.id, f]));
  const tone = (id: string | null | undefined) => {
    const f = id ? forces.get(id) : undefined;
    return f ? toneOf(f) : null;
  };
  const features = sceneFeatures(scene);
  const at = (ll: LonLat) => {
    const q = p.project(ll);
    return { gx: Number(q.x.toFixed(4)), gy: Number(q.y.toFixed(4)), side: (q.x > mid ? "l" : "r") as "l" | "r" };
  };
  const op = scene.kind === "operational" ? (d as OperationalData) : null;
  const cmd = scene.kind === "command" ? (d as CommandData) : null;
  const sea = scene.kind === "naval" ? (d as NavalData) : null;
  const sky = scene.kind === "air" ? (d as AirData) : null;
  const when = (e: { date: string; to?: string }) => (e.to && e.to !== e.date ? formatSpan(e.date, e.to) : formatDate(e.date));

  return scene.phases.map((ph, i) => {
    const shown = phaseFeatures(features, ph.date);
    const items: MapItem[] = shown
      .map((f) => {
        const q = p.project(f.at);
        const item: MapItem = { id: f.id, kind: f.kind, name: f.label ?? f.name, tone: tone(f.force), gx: Number(q.x.toFixed(4)), gy: Number(q.y.toFixed(4)), prio: isHq(f) ? 3 : 1 };
        if (hasLayout(f.kind) && f.schematic) item.m = Math.round(layoutSize(f));
        return item;
      })
      .sort((a, b) => a.gx - b.gx);
    const markers: SceneMarker[] = [];
    let source = "";
    let moves: string[] = [];
    if (op) {
      const fp = op.phases[i];
      source = fp.source;
      moves = fp.moves.map((m) => `${m.formation} (${forces.get(m.force)?.name ?? m.force})`);
      // A battle's id is its name and date, so a battle on two phases (Stalingrad) is the same marker and keeps its focus.
      fp.battles.forEach((b) =>
        markers.push({
          id: `b-${slugOf(b.name)}-${b.date}`,
          kind: "battle",
          what: b.kind && b.kind !== "battle" ? BATTLE_WHAT[b.kind] : undefined,
          name: b.name,
          label: b.name,
          when: b.to ? formatSpan(b.date, b.to) : formatDate(b.date),
          text: b.text,
          source: b.source,
          href: b.ref ? `/battles/${b.ref}` : undefined,
          tone: null,
          ...at(b.at)
        })
      );
      (op.partisans ?? []).forEach((z, zi) =>
        z.actions.forEach((a, j) => {
          if (!inPhase(a, op.phases, i)) return;
          markers.push({ id: `p${zi}-${j}`, kind: a.kind, name: a.name, when: a.to ? formatSpan(a.date, a.to) : formatDate(a.date), text: a.text, source: a.source, tone: tone(z.force) ?? "resistance", ...at(a.at) });
        })
      );
      (op.civilians ?? []).forEach((c, j) => {
        if (!inPhase(c, op.phases, i)) return;
        const where = (Array.isArray(c.at[0]) ? (c.at as LonLat[])[0] : c.at) as LonLat;
        markers.push({ id: `c${j}`, kind: c.kind, name: c.name, when: c.to ? formatSpan(c.date, c.to) : formatDate(c.date), text: c.text, source: c.source, tone: "civilian", ...at(where) });
      });
      // West to east, so the arrow keys move across the map.
      markers.sort((a, b) => a.gx - b.gx);
    } else if (cmd) {
      const k = lastOnOrBefore(cmd.areas, ph.date);
      source = k >= 0 ? cmd.areas[k].source : "No ground under the command yet: the headquarters is planning the invasion.";
    } else if (sea) {
      // Ids are the entry's name and own date, so one on two phases keeps its focus.
      source = [...new Set(sea.airCover.filter((c) => phaseFeatures([c], ph.date).length).map((c) => c.source))].join("; ");
      sea.convoys.forEach((c) => {
        if (!inPhase(c, sea.phases, i)) return;
        const text = `${plural(c.ships, "ship")} in convoy, ${c.lost} sunk. Escort: ${c.escorts.join(", ")}.${c.text ? ` ${c.text}` : ""}`;
        markers.push({ id: `cv-${slugOf(c.name)}-${c.date}`, kind: "convoy", name: `Convoy ${c.name}`, label: c.name, when: when(c), text, source: c.source, tone: tone(c.force), ...at(c.at ?? c.route[Math.floor(c.route.length / 2)]) });
      });
      sea.groups.forEach((g) => {
        if (!inPhase(g, sea.phases, i)) return;
        markers.push({ id: `g-${slugOf(g.name)}-${g.date}`, kind: "group", what: GROUP_WHAT[g.kind], name: g.name, label: g.name, when: when(g), text: g.text, source: g.source, tone: tone(g.force), ...at(g.at ?? g.path[Math.floor(g.path.length / 2)]) });
      });
      sea.sinkings.forEach((s) => {
        if (!inPhase(s, sea.phases, i)) return;
        markers.push({ id: `s-${slugOf(s.name)}-${s.date}`, kind: "sinking", name: s.name, when: when(s), text: s.text, source: s.source, tone: tone(s.force), ...at(s.at) });
      });
      markers.sort((a, b) => a.gx - b.gx);
    } else if (sky) {
      const raids = sky.raids.filter((r) => inPhase(r, sky.phases, i));
      raids.forEach((r) => {
        const text = `${plural(r.aircraft, "aircraft", "aircraft")} from ${r.from}; ${r.lost} lost.${r.text ? ` ${r.text}` : ""}`;
        // The time of day tells apart two raids on one place on one day (London, 15 September): it is in the name, so in the tooltip and the screen reader's text too.
        const time = r.time ? ` (${r.time})` : "";
        markers.push({ id: `r-${slugOf(r.target)}-${r.date}${r.time ? `-${r.time}` : ""}`, kind: "raid", name: `Raid on ${r.target}${time}`, label: shortDate(r.date), when: when(r), text, source: r.source, tone: tone(r.force), ...at(along(r.route, 0.6)) });
      });
      // A place bombed shows while a raid on it is on the map. A city stays from its first raid to the end of the
      // record (its people were bombed again and again), dated with every raid on it so far; the rest go with their raids.
      const [, upTo] = phaseSpan(sky.phases, i);
      sky.targets.forEach((t) => {
        const on = t.kind === "city" ? sky.raids.filter((r) => r.target === t.name && startOf(r.date) <= upTo) : raids.filter((r) => r.target === t.name);
        if (!on.length) return;
        const days = [...new Set([...on].sort((a, b) => a.date.localeCompare(b.date)).map((r) => formatDate(r.date)))].join("; ");
        markers.push({ id: `t-${slugOf(t.name)}`, kind: "target", name: t.name, when: days, text: t.civilians, source: t.source, tone: null, ...at(t.at) });
      });
      markers.sort((a, b) => a.gx - b.gx);
    }
    // Two entries alike in name and date (two raids on London on 15 September) stay apart, in a stable order.
    const seen = new Map<string, number>();
    for (const m of markers) {
      const n = (seen.get(m.id) ?? 0) + 1;
      seen.set(m.id, n);
      if (n > 1) m.id = `${m.id}-${n}`;
    }
    return {
      date: ph.date,
      label: formatDate(ph.date),
      title: ph.title,
      text: ph.text,
      source,
      markers,
      items,
      moves,
      hqs: shown
        .filter(isHq)
        .map((f) => `${f.name} (${FEATURE_KIND_LABEL[f.kind].toLowerCase()})`)
    };
  });
}

/** The legend: each force's ground, the resistance's zones, the civilians' routes; at sea the air cover, convoys and groups; in the air the streams and the radar chain. */
export function sceneLegend(scene: Scene, record: RecordMeta): LegendEntry[] {
  const forceOf = (id: string) => record.forces.find((x) => x.id === id);
  if (scene.kind === "naval") {
    const d = scene.data as NavalData;
    const out: LegendEntry[] = [];
    for (const id of new Set(d.airCover.map((c) => c.force))) {
      const f = forceOf(id);
      if (f) out.push({ name: `${f.name}: air cover over the sea`, tone: toneOf(f), kind: "ground" });
    }
    for (const id of new Set(d.convoys.map((c) => c.force))) {
      const f = forceOf(id);
      if (f) out.push({ name: `${f.name}: convoys`, tone: toneOf(f), kind: "convoy" });
    }
    for (const id of new Set(d.groups.map((g) => g.force))) {
      const f = forceOf(id);
      if (f) out.push({ name: `${f.name}: U-boats, raiders and battle groups`, tone: toneOf(f), kind: "path" });
    }
    return out;
  }
  if (scene.kind === "air") {
    const d = scene.data as AirData;
    const out: LegendEntry[] = [];
    for (const id of new Set(d.raids.map((r) => r.force))) {
      const f = forceOf(id);
      if (f) out.push({ name: `${f.name}: raids, as wide as they were big`, tone: toneOf(f), kind: "stream" });
    }
    for (const id of new Set(d.bases.filter((b) => b.kind === "radar").map((b) => b.force))) {
      const f = forceOf(id);
      if (f) out.push({ name: `${f.name}: radar chain`, tone: toneOf(f), kind: "chain" });
    }
    return out;
  }
  if (scene.kind === "command") {
    const f = record.forces.find((x) => x.bloc === "allies") ?? record.forces[0];
    return [{ name: `Ground under ${record.name.replace(/\s*\(.*\)$/, "")}`, tone: toneOf(f), kind: "ground" }];
  }
  const d = scene.data as OperationalData;
  const held = new Set(d.phases.flatMap((ph) => Object.keys(ph.front)));
  const out: LegendEntry[] = record.forces.filter((f) => held.has(f.id)).map((f) => ({ name: f.name, tone: toneOf(f), kind: "ground" as const }));
  for (const id of new Set((d.partisans ?? []).map((z) => z.force))) {
    const f = record.forces.find((x) => x.id === id);
    if (f) out.push({ name: `${f.name}: areas and actions`, tone: toneOf(f), kind: "zone" });
  }
  if (d.civilians?.length) {
    const words = [...new Set(d.civilians.map((c) => c.kind))].map((k) => CIVILIAN_WORDS[k]);
    const list = words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}` : words[0];
    // A dotted line only where a civilian marker is a route (an evacuation's way east); else a marker.
    const route = d.civilians.some((c) => Array.isArray(c.at[0]));
    out.push({ name: `Civilians: ${list}`, tone: "civilian", kind: route ? "route" : "civilian" });
  }
  return out;
}

/** The map under the canvas. */
export function SceneMap({ scene, record }: { scene: Scene; record: RecordMeta }) {
  const d = scene.data as WideData;
  const p = projectorOf(d.bbox);
  const { lon0, lon1, lat0, lat1 } = d.bbox;
  // Graticule steps from the drawn shape, not the degree span: the map is
  // fitted by width or by height, so a tall map (Norway, ~70°N) is drawn
  // narrow and takes fewer meridians before their labels collide.
  const aspect = (p.box.x1 - p.box.x0) / (p.box.y1 - p.box.y0);
  const fit = (n: number, room: number) => STEPS.find((s) => n / s <= room) ?? STEPS[STEPS.length - 1];
  const lonStep = fit(lon1 - lon0, Math.max(3, Math.round(9 * Math.min(1, aspect / 1.4))));
  const latStep = fit(lat1 - lat0, Math.max(3, Math.round(8 * Math.min(1, 1.4 / aspect))));
  const lons: number[] = [];
  const lats: number[] = [];
  for (let v = Math.ceil(lon0 / lonStep) * lonStep; v <= lon1; v += lonStep) lons.push(v);
  for (let v = Math.ceil(lat0 / latStep) * latStep; v <= lat1; v += latStep) lats.push(v);
  const forces = new Map(record.forces.map((f) => [f.id, f]));
  const clip = `scene-land-${scene.id}`;

  // The poster: the first phase's ground (an operational scene) or the first area (a command scene).
  const poster: { id: string; tone: Tone; d: string }[] = [];
  if (scene.kind === "operational") {
    const first = (d as OperationalData).phases[0];
    for (const [id, rings] of Object.entries(first.front)) {
      const f = forces.get(id);
      if (f) poster.push({ id, tone: toneOf(f), d: path(p, rings, true) });
    }
  } else if (scene.kind === "command") {
    const c = d as CommandData;
    const k = lastOnOrBefore(c.areas, scene.phases[0].date);
    const f = record.forces.find((x) => x.bloc === "allies") ?? record.forces[0];
    if (k >= 0) poster.push({ id: "area", tone: toneOf(f), d: path(p, c.areas[k].area, true) });
  }
  // A naval scene's poster is the first phase's air cover, over the sea: drawn under the land.
  const cover: { id: string; tone: Tone; d: string }[] = [];
  if (scene.kind === "naval") {
    const n = d as NavalData;
    for (const id of new Set(n.airCover.map((c) => c.force))) {
      const f = forces.get(id);
      const rings = coverAt(n.airCover, id, n.phases[0].date);
      if (f && rings.length) cover.push({ id, tone: toneOf(f), d: path(p, rings, true) });
    }
  }
  const rivers = scene.kind === "operational" ? (d as OperationalData).rivers : [];
  const cities = (d as { cities?: { name: string; at: LonLat; capital?: boolean }[] }).cities ?? [];
  const land = path(p, d.land, true);

  return (
    <div aria-hidden className="campaign-map scene-map absolute inset-0 select-none">
      <svg className="absolute inset-0 h-full w-full" focusable="false">
        <rect width="100%" height="100%" className="nm-sea" />
        <g style={FRAME}>
          {cover.length > 0 && (
            <g className="scene-poster">
              {cover.map((x) => (
                <path key={x.id} d={x.d} fillRule="evenodd" data-tone={x.tone} className="scene-poster-ground scene-poster-cover" vectorEffect="non-scaling-stroke" />
              ))}
            </g>
          )}
          <defs>
            <clipPath id={clip}>
              <path d={land} clipRule="evenodd" />
            </clipPath>
          </defs>
          <path d={land} fillRule="evenodd" className="nm-land" vectorEffect="non-scaling-stroke" />
          {lons.map((l) => (
            <path key={`m${l}`} d={path(p, [[[l, lat0], [l, lat1]]], false)} className="nm-grid" vectorEffect="non-scaling-stroke" />
          ))}
          {lats.map((l) => (
            <path key={`p${l}`} d={path(p, [[[lon0, l], [lon1, l]]], false)} className="nm-grid" vectorEffect="non-scaling-stroke" />
          ))}
          {rivers.map((r, i) => (
            <path key={`v${i}`} d={path(p, [r], false)} className="nm-river" vectorEffect="non-scaling-stroke" />
          ))}
          <g className="scene-poster" clipPath={`url(#${clip})`}>
            {poster.map((x) => (
              <path key={x.id} d={x.d} fillRule="evenodd" data-tone={x.tone} className="scene-poster-ground" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </g>
      </svg>

      {lons.map((l) => (
        <span key={`ml${l}`} className="geo-x nm-margin top-1.5" style={geoStyle(p, [l, lat1])}>
          {formatDeg(l, "lon")}
        </span>
      ))}
      {lats.map((l) => (
        <span key={`pl${l}`} className="geo-y nm-margin right-2" style={geoStyle(p, [lon1, l])}>
          {formatDeg(l, "lat")}
        </span>
      ))}
      {d.labels.map((l) => (
        <span key={l.text} data-label="2" className={`geo nm-area-label nm-${l.kind}-label`} style={geoStyle(p, l.at)}>
          {l.text}
        </span>
      ))}
      {cities.map((c) => (
        <span key={c.name} data-label={c.capital ? "4" : "3"} data-flippable="" className={`geo nm-town${c.capital ? " nm-objective" : ""}`} style={geoStyle(p, c.at)}>
          <span className="nm-town-dot" data-dot />
          <span className="nm-town-name">{c.name}</span>
        </span>
      ))}
    </div>
  );
}
