/**
 * Shared helpers and border pieces for the batch 8f maps (Poland 1939 and
 * the Nordic front). Fronts are built as in eastern-front.ts: line pieces
 * joined into rings, each force's ground on one side of a shared line, so
 * neighbours meet without gaps. A ring may run over the sea (the renderer
 * clips the fills to the land) and is then cut to the scene's bbox.
 *
 * Every border here is traced by hand from the maps named below and
 * generalised to about 10–20 km; it is a line for a theatre map, not a
 * survey. Inter-war borders: Kennedy, The German Campaign in Poland (DA Pam
 * 20-255, 1956), map 1 (General Reference Map, facing p. 1: Poland's borders
 * all round), map 2 (p. 4: the German–Polish borders after Versailles) and
 * map 7; Ziemke, The German Northern Theater of Operations (DA Pam 20-271,
 * 1959), map 2 (p. 50), map 17 (facing p. 191) and map 22 (facing p. 297);
 * USMA, The Soviet-Finnish War 1939–1940 (1948), map 1. All seen in the
 * archive.org scans (USMA's on ibiblio).
 */
import type { LonLat, Region } from "../../types";

/** Joins line pieces into one ring, dropping a point repeated where two pieces meet. */
export function ring(...parts: LonLat[][]): LonLat[] {
  const out: LonLat[] = [];
  for (const part of parts)
    for (const p of part) {
      const last = out[out.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
    }
  if (out.length > 1 && out[0][0] === out[out.length - 1][0] && out[0][1] === out[out.length - 1][1]) out.pop();
  return out;
}

/** A piece walked the other way. */
export const rev = (p: LonLat[]): LonLat[] => [...p].reverse();

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/**
 * A ring cut to a box (Sutherland–Hodgman against each edge), so a border
 * that runs past the scene's map ends on its edge. The box is convex, so a
 * ring whose part inside it is one piece comes out one simple ring.
 */
export function clip(r: LonLat[], b: Region): LonLat[] {
  const edges: [(p: LonLat) => boolean, (a: LonLat, c: LonLat) => LonLat][] = [
    [(p) => p[0] >= b.lon0, (a, c) => [b.lon0, a[1] + ((c[1] - a[1]) * (b.lon0 - a[0])) / (c[0] - a[0])]],
    [(p) => p[0] <= b.lon1, (a, c) => [b.lon1, a[1] + ((c[1] - a[1]) * (b.lon1 - a[0])) / (c[0] - a[0])]],
    [(p) => p[1] >= b.lat0, (a, c) => [a[0] + ((c[0] - a[0]) * (b.lat0 - a[1])) / (c[1] - a[1]), b.lat0]],
    [(p) => p[1] <= b.lat1, (a, c) => [a[0] + ((c[0] - a[0]) * (b.lat1 - a[1])) / (c[1] - a[1]), b.lat1]],
  ];
  let out = r;
  for (const [inside, cut] of edges) {
    const inp = out;
    out = [];
    if (!inp.length) break;
    let s = inp[inp.length - 1];
    for (const e of inp) {
      if (inside(e)) {
        if (!inside(s)) out.push(cut(s, e));
        out.push(e);
      } else if (inside(s)) out.push(cut(s, e));
      s = e;
    }
  }
  return ring(out.map(([x, y]) => [r3(x), r3(y)] as LonLat));
}

/** Rings cut to a box; rings wholly outside it are dropped. */
export const clipAll = (rings: LonLat[][], b: Region): LonLat[][] => rings.map((r) => clip(r, b)).filter((r) => r.length >= 3);

/* ============================================================ Poland 1939 */

// The German–Polish border from the Baltic (west of the Corridor) round to the Slovak border at the Jablunkov pass:
// Pomerania, the Noteć, Greater Poland, Silesia and Upper Silesia, with Zaolzie (Polish from October 1938).
export const PL_DE_WEST: LonLat[] = [[17.95, 54.82], [17.8, 54.5], [17.65, 54.05], [17.4, 53.75], [17.3, 53.45], [17.0, 53.15], [16.75, 53.05], [16.05, 52.85], [15.75, 52.6], [15.8, 52.25], [15.95, 52.05], [16.25, 51.75], [16.75, 51.55], [17.2, 51.55], [17.6, 51.4], [17.85, 51.3], [18.1, 51.12], [18.4, 50.95], [18.55, 50.7], [18.8, 50.45], [18.95, 50.35], [18.8, 50.22], [18.42, 50.15], [18.3, 49.98], [18.35, 49.85], [18.55, 49.6], [18.8, 49.5]];
// The Polish–Slovak border along the Carpathians to the Hungarian frontier (Hungary held Carpatho-Ukraine from March 1939).
export const PL_SK: LonLat[] = [[18.8, 49.5], [19.2, 49.42], [19.55, 49.4], [19.85, 49.22], [20.15, 49.25], [20.45, 49.4], [20.75, 49.38], [21.1, 49.38], [21.5, 49.43], [21.85, 49.38], [22.2, 49.15], [22.55, 49.08]];
// The Polish–Hungarian border along the Carpathian crest to the Romanian frontier.
export const PL_HU: LonLat[] = [[22.55, 49.08], [22.9, 48.95], [23.3, 48.8], [23.75, 48.55], [24.2, 48.25], [24.62, 47.95]];
// The Polish–Romanian border: the Cheremosh and the Dniester to the mouth of the Zbruch.
export const PL_RO: LonLat[] = [[24.62, 47.95], [25.2, 48.25], [25.6, 48.42], [25.75, 48.62], [26.05, 48.62], [26.35, 48.55]];
// The Polish–Soviet border of the Treaty of Riga (1921), Zbruch to the Daugava.
export const PL_SU: LonLat[] = [[26.35, 48.55], [26.1, 48.95], [26.05, 49.3], [26.1, 49.55], [26.05, 49.75], [26.2, 50.05], [26.6, 50.3], [26.85, 50.3], [27.25, 50.6], [27.4, 51.2], [27.55, 51.65], [27.6, 52.1], [27.35, 52.35], [27.0, 52.8], [26.9, 53.1], [26.95, 53.5], [27.15, 53.85], [27.4, 54.2], [27.75, 54.55], [28.1, 54.9], [28.4, 55.3], [28.2, 55.85]];
// The Polish–Latvian and Polish–Lithuanian borders (the 1920 demarcation line), Daugava to East Prussia.
export const PL_LT: LonLat[] = [[28.2, 55.85], [27.4, 55.8], [26.6, 55.67], [25.9, 55.5], [25.55, 55.3], [25.1, 55.05], [24.7, 54.8], [24.35, 54.45], [24.0, 54.15], [23.5, 54.15], [23.0, 54.3], [22.8, 54.38]];
// The Polish border with East Prussia, from the Lithuanian frontier west to the Vistula and the Free City of Danzig.
export const PL_EP: LonLat[] = [[22.8, 54.38], [22.55, 54.0], [22.45, 53.72], [22.1, 53.55], [21.8, 53.45], [21.3, 53.45], [20.9, 53.3], [20.45, 53.23], [20.2, 53.35], [19.9, 53.45], [19.55, 53.55], [19.0, 53.6], [18.92, 53.85], [18.85, 54.12]];
// The Free City of Danzig's border with the Corridor, from the Vistula to the sea between Sopot and Gdynia.
export const PL_DANZIG: LonLat[] = [[18.85, 54.12], [18.6, 54.2], [18.4, 54.3], [18.45, 54.42], [18.55, 54.47]];
// Poland's sea edge round the Bay of Danzig and the Hel peninsula (water).
export const PL_SEA: LonLat[] = [[18.55, 54.47], [18.85, 54.55], [18.9, 54.85], [18.0, 54.97]];

/** Poland in its borders of 1 September 1939 (clockwise from the coast west of the Corridor). */
export const POLAND_1939: LonLat[] = ring(PL_DE_WEST, PL_SK, PL_HU, PL_RO, PL_SU, PL_LT, PL_EP, PL_DANZIG, PL_SEA);

// East Prussia and Danzig beyond the Polish border: north over the Lithuanian frontier and the Memel territory, then the sea.
export const EP_OUTER: LonLat[] = [[22.8, 54.38], [22.85, 54.75], [22.6, 55.05], [21.9, 55.08], [21.6, 55.3], [21.5, 55.9], [20.4, 55.9], [19.2, 54.95], [19.05, 54.55], [18.6, 54.42]];
/** East Prussia, the Memel territory and the Free City of Danzig (German from 1 September 1939). */
export const EAST_PRUSSIA: LonLat[] = ring(rev(PL_EP), EP_OUTER, [[18.55, 54.47]], rev(PL_DANZIG));
// Germany, the Protectorate and Slovakia round Poland's west and south: the west edge of the map, the sea and the Hungarian frontier.
export const REICH_OUTER: LonLat[] = [[22.55, 49.08], [22.15, 48.75], [21.0, 48.5], [18.0, 47.9], [12.0, 47.9], [12.0, 55.0], [15.0, 54.95], [17.9, 54.98]];
