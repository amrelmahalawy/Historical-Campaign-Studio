import type { CSSProperties } from "react";
import { formatDeg, graticuleStep, projector, type Campaign, type LonLat, type Projector } from "@/lib/campaigns";

/** Absolutely positions a child at a map coordinate (see .geo in globals.css). */
export function geoStyle(p: Projector, ll: LonLat): CSSProperties {
  const q = p.project(ll);
  return { "--gx": q.x.toFixed(4), "--gy": q.y.toFixed(4) } as CSSProperties;
}

const FRAME = { transform: "translate(calc(var(--map-tx) * 1px), calc(var(--map-ty) * 1px)) scale(var(--map-s))" } as CSSProperties;

function line(p: Projector, pts: LonLat[], close = false) {
  return (
    pts
      .map((ll, i) => {
        const q = p.project(ll);
        return `${i ? "L" : "M"}${q.x.toFixed(4)},${q.y.toFixed(4)}`;
      })
      .join("") + (close ? "Z" : "")
  );
}

/** A slightly irregular oval, for woods and marsh. */
function blob(p: Projector, [lon, lat]: LonLat, rLon: number, rLat: number, n = 14) {
  const pts: LonLat[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.18 * Math.sin(a * 3 + lon * 7);
    pts.push([lon + Math.cos(a) * rLon * w, lat + Math.sin(a) * rLat * w]);
  }
  return line(p, pts, true);
}

function circle(p: Projector, [lon, lat]: LonLat, r: number) {
  const pts: LonLat[] = [];
  const k = Math.cos((lat * Math.PI) / 180);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    pts.push([lon + (Math.cos(a) * r) / k, lat + Math.sin(a) * r]);
  }
  return line(p, pts, true);
}

/** Where a beach's name goes: a little out to sea, toward the fleet. */
function beachLabel(c: Campaign, p: Projector, shore: LonLat): LonLat {
  const s = p.project(shore);
  const f = c.fleet ? p.project([(c.fleet.from[0] + c.fleet.to[0]) / 2, (c.fleet.from[1] + c.fleet.to[1]) / 2]) : { x: s.x, y: s.y - 1 };
  const d = Math.hypot(f.x - s.x, f.y - s.y) || 1;
  return p.unproject(s.x + ((f.x - s.x) / d) * 0.03, s.y + ((f.y - s.y) / d) * 0.03);
}

/**
 * A campaign drawn as a period operations map: sea and coast, rivers, roads
 * and railways, woods, marsh, ridges, minefields, borders, the objectives and
 * the landing beaches, under a graticule. Scaled by the CSS variables
 * MapStage keeps up to date. Labels carry `data-label` (their priority) so
 * MapStage can hide the ones that would collide at the current size.
 */
export function CampaignMap({ campaign: c }: { campaign: Campaign }) {
  const p = projector(c);
  const { lon0, lon1, lat0, lat1 } = c.bbox;
  const span = Math.max(lon1 - lon0, lat1 - lat0);
  const step = graticuleStep(c);
  const fine = step < 1 / 60 + 1e-9 || span < 0.2;
  const lons: number[] = [];
  const lats: number[] = [];
  for (let v = Math.ceil((lon0 - span * 3) / step) * step; v <= lon1 + span; v += step) lons.push(v);
  for (let v = Math.ceil((lat0 - span) / step) * step; v <= lat1 + span; v += step) lats.push(v);
  const southwest: LonLat = [lon0 - span * 3, lat0 - span];
  const northeast: LonLat = [lon1 + span, lat1 + span];
  const town = (id: string) => c.towns.find((t) => t.id === id)!.at;

  return (
    <div aria-hidden className="campaign-map absolute inset-0 select-none">
      <svg className="absolute inset-0 h-full w-full" focusable="false">
        <rect width="100%" height="100%" className={c.land.length ? "nm-sea" : "nm-land-fill"} />
        <g style={FRAME}>
          {c.land.map((ring, i) => (
            <path key={`s${i}`} d={line(p, ring, true)} className="nm-shallows" vectorEffect="non-scaling-stroke" />
          ))}
          {c.land.map((ring, i) => (
            <path key={`l${i}`} d={line(p, ring, true)} className="nm-land" vectorEffect="non-scaling-stroke" />
          ))}
          {c.depressions?.map((ring, i) => (
            <path key={`d${i}`} d={line(p, ring, true)} className="nm-depression" vectorEffect="non-scaling-stroke" />
          ))}
          {lons.map((l) => (
            <path key={`m${l}`} d={line(p, [[l, southwest[1]], [l, northeast[1]]])} className="nm-grid" vectorEffect="non-scaling-stroke" />
          ))}
          {lats.map((l) => (
            <path key={`p${l}`} d={line(p, [[southwest[0], l], [northeast[0], l]])} className="nm-grid" vectorEffect="non-scaling-stroke" />
          ))}
          {c.woods.map(([at, a, b], i) => (
            <path key={`w${i}`} d={blob(p, at, a, b)} className="nm-wood" vectorEffect="non-scaling-stroke" />
          ))}
          {c.marsh.map(([at, a, b], i) => (
            <path key={`h${i}`} d={blob(p, at, a, b)} className="nm-marsh" vectorEffect="non-scaling-stroke" />
          ))}
          {c.craters?.map(([at, r], i) => (
            <path key={`c${i}`} d={circle(p, at, r)} className="nm-crater" vectorEffect="non-scaling-stroke" />
          ))}
          {c.ridges?.map((r, i) => (
            <g key={`r${i}`}>
              <path d={line(p, r)} className="nm-ridge-hachure" vectorEffect="non-scaling-stroke" />
              <path d={line(p, r)} className="nm-ridge" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          {c.borders?.map((b, i) => (
            <path key={`b${i}`} d={line(p, b)} className="nm-border" vectorEffect="non-scaling-stroke" />
          ))}
          {c.rivers.map((r, i) => (
            <path key={`v${i}`} d={line(p, r)} className="nm-river" vectorEffect="non-scaling-stroke" />
          ))}
          {c.runways?.map(([a, b], i) => (
            <g key={`a${i}`}>
              <path d={line(p, [a, b])} className="nm-runway" vectorEffect="non-scaling-stroke" />
              <path d={line(p, [a, b])} className="nm-runway-mark" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          {c.rail?.map((r, i) => (
            <g key={`t${i}`}>
              <path d={line(p, r)} className="nm-rail" vectorEffect="non-scaling-stroke" />
              <path d={line(p, r)} className="nm-rail-ties" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
          {c.roads.map((ids, i) => (
            <path key={`o${i}`} d={line(p, ids.map(town))} className="nm-road" vectorEffect="non-scaling-stroke" />
          ))}
          {c.minefields?.map((m, i) => (
            <path key={`f${i}`} d={line(p, m)} className="nm-mines" vectorEffect="non-scaling-stroke" />
          ))}
          {c.beaches?.map((b) => (
            <path key={b.name} d={line(p, [b.from, b.shore, b.to])} className="nm-beach" vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>

      {/* Margin readings for the graticule. */}
      {lons.map((l) => (
        <span key={`ml${l}`} className="geo-x nm-margin top-1.5" style={geoStyle(p, [l, lat1])}>
          {formatDeg(l, "lon", fine)}
        </span>
      ))}
      {lats.map((l) => (
        <span key={`pl${l}`} className="geo-y nm-margin right-2" style={geoStyle(p, [lon1, l])}>
          {formatDeg(l, "lat", fine)}
        </span>
      ))}

      {c.labels.map((l) => (
        <span key={l.text} data-label="2" className={`geo nm-area-label nm-${l.kind}-label`} style={geoStyle(p, l.at)}>
          {l.text}
        </span>
      ))}
      {c.beaches?.map((b) => (
        <span key={b.name} data-label="3" className="geo nm-beach-label" style={geoStyle(p, beachLabel(c, p, b.shore))}>
          {b.name}
        </span>
      ))}
      {c.towns.map((t) => (
        <span
          key={t.id}
          data-label={t.objective ? "3" : "1"}
          data-flippable=""
          className={`geo nm-town ${t.objective ? "nm-objective" : ""}`}
          style={geoStyle(p, t.at)}
          data-town={t.id}
        >
          <span className="nm-town-dot" />
          <span className="nm-town-name">{t.name}</span>
        </span>
      ))}
    </div>
  );
}
