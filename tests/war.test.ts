import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { BATTLES } from "@/lib/battles";
import { CATALOGUE, HEADINGS, recordById } from "@/lib/war/catalogue";
import { endOf, isIsoDate, startOf } from "@/lib/war/dates";
import { INSTALLATIONS, MAX_BUILDING_KM, activeAt, inRegion, km, validateFeature } from "@/lib/war/features";
import { HQ_KINDS, campaignDate, isHq, layoutFor } from "@/lib/war/layout";
import { STACK_PX, boxHitsShape, entryPoint, fanOut, inView, mercatorProject, sameName, scaleLength } from "@/lib/war/map-items";
import { fights, legend, toneOf } from "@/lib/war/forces";
import { coverAt, sceneFeatures, validateAir, validateCommand, validateNaval, validateOperational } from "@/lib/war/operational";
import { centroid, holes, pairRings, ringArea, shareInside } from "@/lib/war/morph";
import { projector } from "@/lib/campaigns";
import { SCENE_INDEX } from "@/lib/war/scenes/index.generated";
import type { BuildingKind, CommandData, LonLat, MapFeature, NavalData, OperationalData, RecordMeta, Scene, TacticalData } from "@/lib/war/types";

const REVIEW_IDS = BATTLES.map((b) => b.id);

/* -------------------------------------------------------------- catalogue */

test("every record has a unique kebab-case id that no battle review uses", () => {
  const seen = new Set<string>();
  for (const r of CATALOGUE) {
    assert.match(r.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, r.id);
    assert.ok(!seen.has(r.id), `duplicate id ${r.id}`);
    assert.ok(!REVIEW_IDS.includes(r.id), `${r.id} collides with a battle review`);
    seen.add(r.id);
  }
});

test("every entry on the list page is in the catalogue", () => {
  const ids = readFileSync(path.join(process.cwd(), "tests", "fixtures", "war-ids.txt"), "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  assert.equal(ids.length, 87);
  const missing = ids.filter((id) => !recordById(id));
  assert.deepEqual(missing, []);
});

test("dates are ISO and start on or before they end", () => {
  for (const r of CATALOGUE) {
    assert.ok(isIsoDate(r.start), `${r.id} start ${r.start}`);
    assert.ok(isIsoDate(r.end), `${r.id} end ${r.end}`);
    assert.ok(startOf(r.start) <= endOf(r.end), `${r.id}: ${r.start} after ${r.end}`);
    assert.ok(Number(r.start.slice(0, 4)) >= 1927 && Number(r.end.slice(0, 4)) <= 1950, `${r.id} outside 1927–1950`);
  }
});

test("each record sits inside its own region and links its Wikipedia article", () => {
  for (const r of CATALOGUE) {
    assert.ok(r.region.lon0 < r.region.lon1 && r.region.lat0 < r.region.lat1, `${r.id} region`);
    assert.ok(inRegion(r.at, r.region), `${r.id}: marker outside region`);
    assert.match(r.wikipedia, /^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/, r.id);
  }
});

test("headings, sections and parents hang together", () => {
  const headingKeys = HEADINGS.map((h) => h.join("/"));
  for (const r of CATALOGUE) {
    assert.ok(r.headings.length >= 1, r.id);
    assert.equal(r.headings[0][0], r.section, `${r.id}: section is the first heading's`);
    for (const h of r.headings) assert.ok(headingKeys.includes(h.join("/")), `${r.id}: unknown heading ${h.join("/")}`);
    if (r.parent) {
      assert.ok(recordById(r.parent), `${r.id}: parent ${r.parent} missing`);
      // No cycles.
      const chain = new Set([r.id]);
      for (let p: RecordMeta | undefined = recordById(r.parent); p; p = p.parent ? recordById(p.parent) : undefined) {
        assert.ok(!chain.has(p.id), `${r.id}: parent cycle`);
        chain.add(p.id);
      }
    }
  }
  // Entries the list page gives under more than one heading stay one record.
  for (const id of ["second-sino-japanese-war", "s-plan", "soviet-japanese-border-war", "continuation-war", "lapland-war", "battle-of-britain", "southern-france"])
    assert.ok(recordById(id)!.headings.length >= 2, `${id} should keep every heading`);
});

test("forces are well formed: unique ids, tone only for bloc other", () => {
  for (const r of CATALOGUE) {
    assert.ok(r.forces.length >= 1, `${r.id} has no forces`);
    const ids = r.forces.map((f) => f.id);
    assert.equal(new Set(ids).size, ids.length, `${r.id}: duplicate force id`);
    for (const f of r.forces) {
      assert.ok(f.name && f.nations.length, `${r.id}/${f.id}: name and nations`);
      if (f.bloc === "other") assert.ok(f.tone === "violet" || f.tone === "ochre", `${r.id}/${f.id}: other needs a tone`);
      else assert.equal(f.tone, undefined, `${r.id}/${f.id}: tone only for bloc other`);
    }
  }
});

test("every enemies pair names two different forces of the record and never civilians", () => {
  for (const r of CATALOGUE) {
    const byId = new Map(r.forces.map((f) => [f.id, f]));
    const pairs = new Set<string>();
    for (const [a, b] of r.enemies) {
      assert.ok(byId.has(a) && byId.has(b), `${r.id}: ${a}–${b} not both forces`);
      assert.notEqual(a, b, `${r.id}: a force can't fight itself`);
      assert.notEqual(byId.get(a)!.bloc, "civilians", `${r.id}: civilians are never a party`);
      assert.notEqual(byId.get(b)!.bloc, "civilians", `${r.id}: civilians are never a party`);
      const key = [a, b].sort().join("|");
      assert.ok(!pairs.has(key), `${r.id}: pair ${key} listed twice`);
      pairs.add(key);
    }
    // Everyone but civilians fights someone, except in command records, which may list only the command.
    if (r.kind !== "command")
      for (const f of r.forces) if (f.bloc !== "civilians") assert.ok(r.enemies.some((p) => p.includes(f.id)), `${r.id}/${f.id} fights nobody`);
  }
});

test("fights is symmetric, and false for co-belligerents (Poland 1939)", () => {
  for (const r of CATALOGUE)
    for (const a of r.forces)
      for (const b of r.forces) {
        assert.equal(fights(r, a.id, b.id), fights(r, b.id, a.id), `${r.id}: ${a.id}/${b.id}`);
        if (a.bloc === "civilians" || b.bloc === "civilians" || a.id === b.id) assert.equal(fights(r, a.id, b.id), false);
      }
  for (const id of ["invasion-of-poland", "soviet-invasion-of-poland"]) {
    const poland = recordById(id)!;
    const germany = poland.forces.find((f) => f.bloc === "axis")!;
    const ussr = poland.forces.find((f) => f.nations.some((n) => n.startsWith("Soviet Union")))!;
    const pl = poland.forces.find((f) => f.bloc === "allies")!;
    assert.ok(fights(poland, germany.id, pl.id) && fights(poland, pl.id, germany.id));
    assert.ok(fights(poland, ussr.id, pl.id));
    assert.equal(fights(poland, germany.id, ussr.id), false, "Germany and the USSR never fight in Poland");
    assert.equal(ussr.bloc, "other", "the USSR was not an Axis member");
  }
});

test("toneOf gives Allied and Axis colours only to those blocs", () => {
  for (const r of CATALOGUE)
    for (const f of r.forces) {
      const t = toneOf(f);
      assert.equal(t === "allied", f.bloc === "allies", `${r.id}/${f.id}`);
      assert.equal(t === "axis", f.bloc === "axis", `${r.id}/${f.id}`);
    }
  assert.equal(toneOf({ bloc: "other", tone: "ochre" }), "ochre");
  assert.equal(toneOf({ bloc: "civilians" }), "civilian");
  assert.equal(toneOf({ bloc: "resistance" }), "resistance");
  const winter = recordById("winter-war")!;
  assert.deepEqual(new Set(legend(winter.forces).map((l) => l.tone)), new Set(["violet", "ochre", "civilian"]));
});

test("before September 1939 there were no Allies or Axis: pre-war records use neither bloc", () => {
  const prewar = CATALOGUE.filter((r) => endOf(r.end) < "1939-09-01");
  assert.ok(prewar.length >= 12, "fixture: the pre-war records");
  for (const r of prewar) for (const f of r.forces) assert.ok(f.bloc !== "allies" && f.bloc !== "axis", `${r.id}/${f.id} is ${f.bloc}`);
  // Khalkhin Gol ends on 16 September 1939, between two states outside the European war.
  for (const f of recordById("soviet-japanese-border-war")!.forces) assert.ok(f.bloc !== "allies" && f.bloc !== "axis", f.id);
});

test("every battle review belongs to exactly one record", () => {
  for (const id of REVIEW_IDS) {
    const owners = CATALOGUE.filter((r) => r.reviews?.includes(id));
    assert.equal(owners.length, 1, `${id} listed by ${owners.map((o) => o.id).join(", ") || "no record"}`);
  }
  for (const r of CATALOGUE) for (const id of r.reviews ?? []) assert.ok(REVIEW_IDS.includes(id), `${r.id}: unknown review ${id}`);
});

/* ----------------------------------------------------------------- scenes */

/** Every point a tactical scene places on its map (not its geography: coast, rivers, woods). */
function tacticalPoints(d: TacticalData): LonLat[] {
  const pts: LonLat[] = [];
  pts.push(...d.towns.map((t) => t.at), ...d.factionPins, ...d.labels.map((l) => l.at));
  for (const b of d.beaches ?? []) pts.push(b.shore, b.from, b.to);
  for (const e of Object.values(d.entry)) if ("points" in e) pts.push(...e.points);
  if (d.fleet) pts.push(d.fleet.from, d.fleet.to);
  for (const bs of Object.values(d.artillery)) pts.push(...bs.map((b) => b.at));
  for (const v of d.navy ?? []) pts.push(...v.path);
  for (const r of d.raids ?? []) pts.push(...r.path);
  
  for (const s of d.start) if (typeof s.at !== "string") pts.push(s.at);
  for (const f of d.features ?? []) pts.push(f.at);
  return pts;
}

test("the scene index lists only catalogue records", () => {
  for (const id of Object.keys(SCENE_INDEX)) assert.ok(recordById(id), `scene ${id} has no catalogue record`);
});

test("the scene index has the operational and command pilots and the Kursk battle under the Eastern Front", () => {
  assert.equal(SCENE_INDEX["eastern-front"]?.kind, "operational");
  assert.equal(SCENE_INDEX["shaef"]?.kind, "command");
  assert.equal(SCENE_INDEX["kursk-1943"]?.kind, "tactical");
  assert.equal(recordById("kursk-1943")?.parent, "eastern-front");
  assert.ok(recordById("kursk-1943")?.reviews?.includes("kursk"), "the Kursk review belongs to the Kursk battle");
});

test("the scene index has the naval and air pilots", () => {
  assert.equal(SCENE_INDEX["battle-of-the-atlantic"]?.kind, "naval");
  assert.equal(SCENE_INDEX["battle-of-britain"]?.kind, "air");
});

test("the war model and the scene renderers import no server-only code", () => {
  const root = process.cwd();
  const files = [
    ...readdirSync(path.join(root, "lib", "war")).filter((f) => f.endsWith(".ts")).map((f) => path.join("lib", "war", f)),
    ...readdirSync(path.join(root, "lib", "war", "scenes")).filter((f) => f.endsWith(".ts")).map((f) => path.join("lib", "war", "scenes", f)),
    // Every scene module: the renderers and their helpers, and the map the server draws (its types reach the client).
    ...readdirSync(path.join(root, "components"))
      .filter((f) => /^scene-.*\.tsx?$/.test(f))
      .map((f) => path.join("components", f))
  ];
  for (const f of ["scene-air.ts", "scene-canvas.ts", "scene-clock.ts", "scene-command.ts", "scene-map.tsx", "scene-naval.ts", "scene-operational.ts", "scene-theatre.tsx"]) assert.ok(files.includes(path.join("components", f)), `${f} is checked`);
  for (const f of files) {
    const text = readFileSync(path.join(root, f), "utf8");
    for (const bad of [/from "server-only"/, /import "server-only"/, /@\/lib\/db/, /from "pg"/, /next\/headers/, /@\/lib\/auth/]) assert.ok(!bad.test(text), `${f} imports ${bad}`);
  }
});

for (const [id, entry] of Object.entries(SCENE_INDEX)) {
  test(`scene ${id} validates`, async () => {
    const meta = recordById(id)!;
    const scene: Scene = (await entry.load()).default;
    assert.equal(scene.id, id, "scene id is its file name");
    assert.equal(scene.kind, entry.kind, "the index read the right kind");
    // Sources: at least two, one of them a published or official history.
    assert.ok(scene.sources.length >= 2, "at least two sources");
    assert.ok(scene.sources.some((s) => s.kind === "published" || s.kind === "official"), "a published or official source");
    for (const s of scene.sources) assert.ok(s.title.trim().length > 3);
    // Forces are the catalogue's.
    assert.deepEqual(scene.forces, meta.forces);
    assert.ok(scene.summary && scene.outcome && scene.aftermath, "summary, outcome and aftermath");
    assert.ok(scene.phases.length >= 1, "phases");
    if (scene.kind === "tactical") {
      const d = scene.data as TacticalData;
      const [a, b] = d.sides;
      assert.ok(meta.forces.some((f) => f.id === a) && meta.forces.some((f) => f.id === b), "sides are record forces");
      assert.ok(fights(meta, a, b), "the two sides fight each other");
      const keyed = [d.entry, d.armour, d.infantry, d.air.by, d.artillery, d.supply ?? {}].flatMap((o) => Object.keys(o));
      for (const k of keyed) assert.ok(k === a || k === b, `${k} is not one of the sides`);
      for (const k of [...d.start, ...(d.navy ?? []), ...(d.trains ?? []), ...(d.raids ?? [])].map((x) => x.force)) assert.ok(k === a || k === b, `${k} is not a side`);
      for (const t of d.towns) if (t.held) assert.ok(t.held === a || t.held === b);
      for (const p of tacticalPoints(d)) assert.ok(inRegion(p, meta.region), `point ${p} outside ${id}'s region`);
      for (const f of d.features ?? []) assert.deepEqual(validateFeature(f, meta.region), []);
      // Six slots for the site's faction pins (the landing pins every faction it has, up to six).
      assert.equal(d.factionPins.length, 6, "six faction pin slots");
    }
    // Operational and command scenes (plan Task 8b): sorted phases, known forces, HQs that never overlap,
    // civilians never a party, every point in the bbox, sources everywhere.
    const known = new Set([...CATALOGUE.map((r) => r.id), ...REVIEW_IDS]);
    if (scene.kind === "operational") assert.deepEqual(validateOperational(scene, meta, known), []);
    if (scene.kind === "command") assert.deepEqual(validateCommand(scene, meta, known), []);
    // Naval and air scenes (plan Task 8c): the same, plus convoys and raids that lose no more than they had,
    // events dated inside the record, air cover rings that fill rightly, and a source on everything placed.
    if (scene.kind === "naval") assert.deepEqual(validateNaval(scene, meta), []);
    if (scene.kind === "air") assert.deepEqual(validateAir(scene, meta), []);
  });
}

// The front morph pairs like with like on the real data: between every two consecutive phases, a matched
// pair of rings never differs in area more than five times unless the smaller lies in the bigger (the same
// ground growing or shrinking: a beachhead into a lodgement, the Reich into its last pocket). Everything else
// appears or vanishes at its own centre, and never while a much smaller ring takes over its ground.
for (const [id, entry] of Object.entries(SCENE_INDEX)) {
  if (entry.kind !== "operational" && entry.kind !== "command" && entry.kind !== "naval") continue;
  test(`scene ${id}: the front morph pairs rings of like size and place`, async () => {
    const scene: Scene = (await entry.load()).default;
    const d = scene.data as OperationalData | CommandData | NavalData;
    const pj = projector({ bbox: d.bbox } as Parameters<typeof projector>[0]);
    const rings = (rs: readonly LonLat[][]) => rs.map((r) => r.map((ll) => pj.project(ll)));
    const steps: [string, LonLat[][], LonLat[][]][] = [];
    if (scene.kind === "operational") {
      const ph = (d as OperationalData).phases;
      const ids = [...new Set(ph.flatMap((p) => Object.keys(p.front)))];
      for (let i = 0; i + 1 < ph.length; i++) for (const f of ids) steps.push([`${ph[i].date}→${ph[i + 1].date} ${f}`, ph[i].front[f] ?? [], ph[i + 1].front[f] ?? []]);
    } else if (scene.kind === "naval") {
      // A naval scene's air cover morphs per force from phase to phase, as scene-naval.ts draws it.
      const nd = d as NavalData;
      for (const f of new Set(nd.airCover.map((c) => c.force)))
        for (let i = 0; i + 1 < nd.phases.length; i++) steps.push([`air cover ${nd.phases[i].date}→${nd.phases[i + 1].date} ${f}`, coverAt(nd.airCover, f, nd.phases[i].date), coverAt(nd.airCover, f, nd.phases[i + 1].date)]);
    } else {
      const ar = (d as CommandData).areas;
      for (let i = 0; i + 1 < ar.length; i++) steps.push([`${ar[i].date}→${ar[i + 1].date}`, ar[i].area, ar[i + 1].area]);
    }
    for (const [what, a, b] of steps) {
      const [A, B] = [rings(a), rings(b)];
      const [hA, hB] = [holes(A), holes(B)];
      const area = (r: readonly { x: number; y: number }[]) => Math.abs(ringArea(r.flatMap((p) => [p.x, p.y])));
      for (const [i, j] of pairRings(A, B)) {
        assert.equal(hA[i], hB[j], `${what}: ring ${i} pairs a hole with ground`);
        const [ra, rb] = [area(A[i]), area(B[j])];
        const [small, big] = ra <= rb ? [A[i], B[j]] : [B[j], A[i]];
        const share = shareInside(small, big);
        const apart = Math.hypot(centroid(small).x - centroid(big).x, centroid(small).y - centroid(big).y) / (Math.sqrt(ra) + Math.sqrt(rb));
        assert.ok(share > 0 || apart < 0.5, `${what}: rings ${i} and ${j} share no ground`);
        const ratio = Math.max(ra, rb) / Math.min(ra, rb);
        if (ratio > 5) assert.ok(share >= 0.8, `${what}: rings ${i} and ${j} are ${ratio.toFixed(0)}× apart in area and the smaller is only ${(share * 100).toFixed(0)}% inside the bigger`);
      }
      // A big ring never vanishes to a point while a small one grows into its ground (nor appears from a point
      // while a big one shrinks out of it): an unpaired ring sharing ground with a pair's other end, more than
      // five times the size of that pair's own end on its side, should have been the one paired.
      const pairs = pairRings(A, B);
      const overlap = (p: readonly { x: number; y: number }[], q: readonly { x: number; y: number }[]) => shareInside(p, q) > 0 || shareInside(q, p) > 0;
      for (const [X, Y, hX, hY, side, flip] of [
        [A, B, hA, hB, "vanishes", false],
        [B, A, hB, hA, "appears", true]
      ] as const) {
        const paired = new Set(pairs.map(([i, j]) => (flip ? j : i)));
        X.forEach((u, k) => {
          if (paired.has(k) || u.length < 3) return;
          for (const [i, j] of pairs) {
            const [mine, other] = flip ? [j, i] : [i, j];
            if (hX[k] !== hY[other] || !overlap(u, Y[other])) continue;
            assert.ok(area(u) <= 5 * area(X[mine]), `${what}: ring ${k} ${side} at a point while ring ${mine}, ${(area(u) / area(X[mine])).toFixed(0)}× smaller, takes its ground`);
          }
        });
      }
    }
  });
}

test("SHAEF: from the Seine on, every bypassed garrison is a hole in the ground, never shaded as Allied", async () => {
  const sh: Scene = (await SCENE_INDEX["shaef"].load()).default;
  for (const a of (sh.data as CommandData).areas) {
    if (a.date < "1944-08-25") continue;
    const P = a.area.map((r) => r.map(([x, y]) => ({ x, y })));
    holes(P).forEach((h, k) => assert.equal(h, k > 0, `${a.date}: ring ${k} ${k ? "should be a hole" : "is the ground"}`));
  }
});

/* ------------------------------------------------- historical features (§6) */

const kinds = (fs: readonly MapFeature[], k: BuildingKind[]) => new Set(fs.flatMap((f) => layoutFor(f).map((b) => b.kind)).filter((x) => k.includes(x)));

for (const [id, entry] of Object.entries(SCENE_INDEX)) {
  if (entry.kind !== "tactical") continue;
  test(`scene ${id}: historical features cover both sides, depots, towns and installations`, async () => {
    const d = (await entry.load()).default.data as TacticalData;
    const fs = d.features ?? [];
    assert.ok(fs.length > 0, "the scene has features");
    // Unique ids, real sources.
    assert.equal(new Set(fs.map((f) => f.id)).size, fs.length, "feature ids are unique");
    for (const f of fs) assert.ok(f.source.trim().length >= 10, `${f.id}: source`);
    // On the scene's map or on its review's map.
    const review = BATTLES.find((b) => b.campaign === d.id);
    for (const f of fs) assert.ok(inRegion(f.at, d.bbox) || (review && inRegion(f.at, review.region)), `${f.id} lies off both the scene's and its review's map`);
    // An HQ that moved is several entries for one unit; they never overlap.
    for (const a of fs)
      for (const b of fs) {
        if (a === b || !a.unit || a.unit !== b.unit || a.kind !== b.kind) continue;
        const from = (f: MapFeature) => (f.from ? startOf(f.from) : "0000");
        const to = (f: MapFeature) => (f.to ? endOf(f.to) : "9999");
        assert.ok(to(a) < from(b) || to(b) < from(a), `${a.id} and ${b.id} (${a.unit}) overlap in dates`);
      }
    const opening = campaignDate(d);
    for (const side of d.sides) {
      const own = fs.filter((f) => f.force === side);
      assert.ok(own.some(isHq), `${side}: an HQ-kind feature`);
      const sup = d.supply?.[side];
      if (sup) {
        assert.ok(own.some((f) => f.kind === "depot" && f.stocks?.length), `${side}: a depot with stocks`);
        // The trucks' depot is a real one of this side, in place when the scene opens.
        const depot = fs.find((f) => f.id === sup.depot);
        assert.ok(depot && depot.kind === "depot" && depot.force === side, `${side}: supply depot ${sup.depot} is one of its depots`);
        assert.ok(activeAt([depot], opening).length, `${side}: depot ${sup.depot} is in place on ${opening}`);
      }
    }
    // The landing and record maps open on the scene's first day: each side shows an HQ on the map then, or the scene says why not.
    for (const side of d.sides) {
      const hqs = activeAt(fs.filter((f) => f.force === side && isHq(f)), opening).filter((f) => inRegion(f.at, d.bbox));
      const waiver = d.hqWaiver?.side === side ? d.hqWaiver : undefined;
      assert.ok(hqs.length > 0 || (waiver && waiver.note.length > 40), `${side}: no HQ on the map on ${opening} and no hqWaiver`);
      if (waiver) assert.equal(hqs.length, 0, `${side}: hqWaiver while an HQ is on the map`);
    }
    assert.ok(fs.filter((f) => f.kind === "town").length >= 3, "at least three towns");
    // Runways given by the sources are drawn as given.
    for (const f of fs.filter((x) => x.runways?.length)) {
      const drawn = layoutFor(f).filter((b) => b.kind === "runway");
      assert.equal(drawn.length, f.runways!.length, `${f.id}: one drawn runway per sourced runway`);
      f.runways!.forEach((r, i) => {
        const o = drawn[i].outline;
        assert.ok(Math.abs(km(o[0], o[1]) * 1000 - r.length) < r.length * 0.01, `${f.id}: runway ${i} length`);
      });
    }
    // Installations are drawn in detail: airfields with runways and hangars, depots with sheds and stacks.
    for (const f of fs) {
      const layout = layoutFor(f);
      if (f.kind === "airfield") assert.deepEqual(kinds([f], ["runway", "hangar"]), new Set(["runway", "hangar"]), `${f.id}: runways and hangars`);
      if (f.kind === "depot") assert.ok(layout.some((b) => b.kind === "shed" || b.kind === "stack"), `${f.id}: sheds or stacks`);
      if (INSTALLATIONS.includes(f.kind)) assert.ok(layout.length > 0, `${f.id}: drawn as buildings`);
      for (const b of layout) for (const v of b.outline) assert.ok(km(v, f.at) <= MAX_BUILDING_KM, `${f.id}: ${b.kind} too far out`);
    }
  });
}

test("the five reviews linked to a scene show HQs on every phase's date", async () => {
  for (const b of BATTLES.filter((x) => x.campaign)) {
    const record = CATALOGUE.find((r) => r.reviews?.includes(b.id))!;
    const d = (await SCENE_INDEX[record.id].load()).default.data as TacticalData;
    for (const ph of b.phases) {
      assert.ok(ph.on && isIsoDate(ph.on), `${b.id} "${ph.title}": ISO date`);
      const hqs = activeAt((d.features ?? []).filter(isHq), ph.on!).filter((f) => inRegion(f.at, b.region));
      assert.ok(hqs.length > 0, `${b.id} "${ph.title}" (${ph.on}): no HQ on the map`);
    }
  }
});

/* --------------------------------------------------------------- features */

const REGION = { lon0: -1.5, lon1: 0, lat0: 49, lat1: 49.6 };
const base: MapFeature = { id: "f", kind: "division_hq", force: "germany", name: "352. ID HQ", at: [-0.9, 49.2], source: "Harrison, Cross-Channel Attack (1951), map V" };

test("activeAt keeps only features in place on the date, inclusive", () => {
  const fs: MapFeature[] = [
    { ...base, id: "a", to: "1944-06-08" },
    { ...base, id: "b", from: "1944-06-09", to: "1944-06" },
    { ...base, id: "c" },
    { ...base, id: "d", from: "1944-07" }
  ];
  assert.deepEqual(activeAt(fs, "1944-06-08").map((f) => f.id), ["a", "c"]);
  assert.deepEqual(activeAt(fs, "1944-06-09").map((f) => f.id), ["b", "c"]);
  assert.deepEqual(activeAt(fs, "1944-06-30").map((f) => f.id), ["b", "c"]);
  assert.deepEqual(activeAt(fs, "1944-07-01").map((f) => f.id), ["c", "d"]);
});

test("activeAt gives a moved HQ's one position for the date", () => {
  const moved: MapFeature[] = [
    { ...base, id: "bastogne", unit: "VIII Corps", kind: "corps_hq", to: "1944-12-18" },
    { ...base, id: "neufchateau", unit: "VIII Corps", kind: "corps_hq", from: "1944-12-19" }
  ];
  assert.deepEqual(activeAt(moved, "1944-12-16").map((f) => f.id), ["bastogne"]);
  assert.deepEqual(activeAt(moved, "1944-12-18").map((f) => f.id), ["bastogne"]);
  assert.deepEqual(activeAt(moved, "1944-12-19").map((f) => f.id), ["neufchateau"]);
});

test("campaignDate follows the scene clock across midnight", () => {
  const c = { date: { day: 23, month: "October", year: 1942, hour: 21, minute: 40 } };
  assert.equal(campaignDate(c), "1942-10-23");
  assert.equal(campaignDate(c, 139), "1942-10-23");
  assert.equal(campaignDate(c, 140), "1942-10-24");
});

test("schematic layouts: each kind's buildings, turned to the bearing and scaled to the size", () => {
  const at: LonLat = [-0.9, 49.2];
  const field: MapFeature = { ...base, kind: "airfield", at, schematic: true, bearing: 0, size: 2000 };
  const runway = layoutFor(field).find((b) => b.kind === "runway")!;
  // A north–south runway 2 km long: its ends are about 1 km north and south of the centre.
  const lats = runway.outline.map(([, lat]) => lat);
  const lons = runway.outline.map(([lon]) => lon);
  assert.ok(Math.abs(km([at[0], Math.max(...lats)], at) - 1) < 0.02);
  assert.ok(km([Math.max(...lons), at[1]], at) < 0.05, "narrow east–west");
  const kindsOf = (kind: MapFeature["kind"]) => new Set(layoutFor({ ...base, kind, at, schematic: true }).map((b) => b.kind));
  for (const k of ["runway", "taxiway", "hangar", "dispersal", "control_tower", "fuel_store", "bomb_store"] as const) assert.ok(kindsOf("airfield").has(k), k);
  for (const k of ["quay", "dock", "warehouse", "fuel_tank"] as const) assert.ok(kindsOf("port").has(k), k);
  for (const k of ["barracks", "motor_pool", "workshop", "parade_ground"] as const) assert.ok(kindsOf("army_base").has(k), k);
  assert.ok(kindsOf("camp").has("tent_lines"));
  for (const k of ["shed", "stack"] as const) assert.ok(kindsOf("depot").has(k), k);
  for (const k of ["casemate", "gun_pit"] as const) assert.ok(kindsOf("strongpoint").has(k), k);
  // Period outlines win over the schematic; HQs and towns have no layout.
  const own = [{ kind: "hangar" as const, outline: [at, at, at] }];
  assert.deepEqual(layoutFor({ ...field, buildings: own }), own);
  assert.deepEqual(layoutFor({ ...base, schematic: true }), []);
  assert.deepEqual(layoutFor({ ...base, kind: "airfield", at }), [], "no layout without schematic or buildings");
  assert.deepEqual([...HQ_KINDS], ["army_hq", "corps_hq", "division_hq", "command_post"]);
});

test("validateFeature finds each problem", () => {
  assert.deepEqual(validateFeature(base, REGION), []);
  assert.equal(validateFeature({ ...base, source: "a book" }, REGION).length, 1);
  assert.equal(validateFeature({ ...base, at: [2, 49.2] }, REGION).length, 1);
  assert.equal(validateFeature({ ...base, from: "1944-07-01", to: "1944-06-30" }, REGION).length, 1);
  // Installations need buildings or a schematic layout.
  const airfield: MapFeature = { ...base, kind: "airfield", name: "Carpiquet" };
  assert.equal(validateFeature(airfield, REGION).length, 1);
  assert.deepEqual(validateFeature({ ...airfield, schematic: true }, REGION), []);
  const runway = { kind: "runway" as const, outline: [[-0.905, 49.2], [-0.895, 49.2], [-0.895, 49.201], [-0.905, 49.201]] as LonLat[] };
  assert.deepEqual(validateFeature({ ...airfield, buildings: [runway] }, REGION), []);
  // Radar, flak sites, field hospitals and POW camps are installations too.
  for (const kind of ["radar", "flak_site", "field_hospital", "pow_camp"] as const) {
    assert.ok(INSTALLATIONS.includes(kind), kind);
    assert.equal(validateFeature({ ...base, kind }, REGION).length, 1, kind);
    assert.deepEqual(validateFeature({ ...base, kind, schematic: true }, REGION), [], kind);
  }
  // A building vertex more than 5 km away.
  const far = { kind: "hangar" as const, outline: [[-0.9, 49.2], [-0.8, 49.2], [-0.8, 49.21]] as LonLat[] };
  assert.equal(validateFeature({ ...airfield, buildings: [far] }, REGION).length, 1);
});

/* ------------------------------------------------- map items (feature-layer) */

test("sameName matches a feature to the scene town it shares a name with", () => {
  assert.ok(sameName({ name: "Airfield No. 3 (Motoyama No. 3), unfinished", label: "Airfield No. 3", kind: "airfield" }, "Airfield No. 3"));
  assert.ok(sameName({ name: "Kitano Point, northern tip of the island", kind: "landmark" }, "Kitano Point"));
  assert.ok(sameName({ name: "Alam el Halfa ridge", kind: "landmark" }, "Alam el Halfa"));
  assert.ok(sameName({ name: "Sainte-Mère-Église", kind: "town" }, "Sainte-Mere-Eglise"));
  // A depot, station or castle named for its town is another place.
  assert.ok(!sameName({ name: "Prokhorovka transshipment base", label: "Prokhorovka base", kind: "depot" }, "Prokhorovka"));
  assert.ok(!sameName({ name: "Clervaux castle", kind: "strongpoint" }, "Clervaux"));
});

test("fanOut spreads stacked points onto a ring and leaves the rest alone", () => {
  const pts = [
    { x: 100, y: 100 },
    { x: 101, y: 100 },
    { x: 100, y: 102 },
    { x: 300, y: 300 }
  ];
  const off = fanOut(pts);
  assert.deepEqual(off[3], { x: 0, y: 0 });
  const at = pts.map((p, i) => ({ x: p.x + off[i].x, y: p.y + off[i].y }));
  for (let i = 0; i < 3; i++)
    for (let j = i + 1; j < 3; j++) assert.ok(Math.hypot(at[i].x - at[j].x, at[i].y - at[j].y) > STACK_PX * 2, `${i} and ${j} apart`);
  // A town keeps its point; the feature on it moves off.
  const kept = fanOut([{ x: 0, y: 0 }, { x: 1, y: 1 }], [true, false]);
  assert.deepEqual(kept[0], { x: 0, y: 0 });
  assert.ok(Math.hypot(kept[1].x, kept[1].y) > STACK_PX);
});

test("fanOut does not chain a line of close points into one wide ring", () => {
  // A coast of stations a few px apart (a radar chain at phone width): each
  // fans out with its own neighbours, not round the whole line.
  const line = Array.from({ length: 20 }, (_, i) => ({ x: 100 + i * 6, y: 100 }));
  const off = fanOut(line);
  for (const o of off) assert.ok(Math.hypot(o.x, o.y) < 40, `offset ${Math.round(Math.hypot(o.x, o.y))}px`);
  // Order-independent: the same points in another order get the same places.
  const back = fanOut([...line].reverse()).reverse();
  off.forEach((o, i) => assert.ok(Math.abs(o.x - back[i].x) < 1e-9 && Math.abs(o.y - back[i].y) < 1e-9, `point ${i}`));
});

/** Pairs of items whose fanned-out places lie within 1 px of each other: a stack the pointer can't tell apart. */
function stacks(pos: { x: number; y: number }[], keep: boolean[] = []): [number, number][] {
  const off = fanOut(pos, keep);
  const at = pos.map((p, i) => ({ x: p.x + off[i].x, y: p.y + off[i].y }));
  const out: [number, number][] = [];
  for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (Math.hypot(at[i].x - at[j].x, at[i].y - at[j].y) < 1) out.push([i, j]);
  return out;
}

test("fanOut leaves no two features of any scene on one place, at phone, desktop and zoomed scales", async () => {
  for (const [id, e] of Object.entries(SCENE_INDEX)) {
    const scene = (await e.load()).default;
    const fs = sceneFeatures(scene);
    const pj = projector({ bbox: (scene.data as { bbox: TacticalData["bbox"] }).bbox } as Parameters<typeof projector>[0]);
    // Every date the features change on, and every phase.
    const dates = new Set<string>([...scene.phases.map((p) => p.date), ...fs.flatMap((f) => [f.from, f.to].filter((x): x is string => !!x))]);
    for (const date of dates) {
      const on = activeAt(fs, date);
      const q = on.map((f) => pj.project(f.at));
      for (const s of [300, 413, 600, 840, 1300, 2500, 5000]) {
        const bad = stacks(q.map((p) => ({ x: p.x * s, y: p.y * s })), on.map((f) => f.kind === "town"));
        assert.deepEqual(bad.map(([i, j]) => `${on[i].name} = ${on[j].name}`), [], `${id} on ${date} at ${s}`);
      }
    }
  }
});

test("fanOut leaves no two HQs of a battle review's map on one place", async () => {
  const { regionMap } = await import("@/lib/geo");
  const { CAMPAIGN_RECORD } = await import("@/lib/campaigns");
  for (const b of BATTLES) {
    const entry = b.campaign ? SCENE_INDEX[CAMPAIGN_RECORD[b.campaign]] : undefined;
    const scene = entry ? (await entry.load()).default : null;
    const t = scene?.kind === "tactical" ? (scene.data as TacticalData) : null;
    const m = regionMap(b, t?.land, (t?.features ?? []).map((f) => ({ f, tone: null })));
    m.phases.forEach((ph, k) => {
      for (const s of [0.3, 0.375, 0.6, 1, 1.44, 3, 6]) {
        const bad = stacks(ph.hqs.map((h) => ({ x: h.x * s, y: h.y * s })));
        assert.deepEqual(bad.map(([i, j]) => `${ph.hqs[i].label} = ${ph.hqs[j].label}`), [], `${b.id} phase ${k} at ${s}`);
      }
    });
  }
});

test("inView and scaleLength", () => {
  assert.ok(inView({ x: -5, y: 10 }, 100, 100));
  assert.ok(!inView({ x: -20, y: 10 }, 100, 100));
  assert.equal(scaleLength(2000), 500);
  assert.equal(scaleLength(400), 100);
});

test("boxHitsShape: a label touches a filled footprint inside or across it, a wire loop only on its line", () => {
  const square = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 }
  ];
  const label = (l: number, t: number) => ({ l, t, r: l + 40, b: t + 12 });
  assert.ok(boxHitsShape(label(30, 40), { pts: square, filled: true }), "inside a building");
  assert.ok(!boxHitsShape(label(30, 40), { pts: square, filled: false }), "inside a wire perimeter, clear of the wire");
  assert.ok(boxHitsShape(label(80, 40), { pts: square, filled: false }), "across the wire");
  assert.ok(!boxHitsShape(label(104, 40), { pts: square, filled: true }), "4 px clear");
  assert.ok(boxHitsShape(label(104, 40), { pts: square, filled: true }, 5), "within the padding");
  // A thin diagonal runway: its bounding box covers the label, the runway does not.
  const runway = [
    { x: 0, y: 200 },
    { x: 6, y: 194 },
    { x: 206, y: -6 },
    { x: 200, y: 0 }
  ];
  assert.ok(!boxHitsShape(label(10, 10), { pts: runway, filled: true }), "in the runway's box, off the runway");
  assert.ok(boxHitsShape(label(90, 95), { pts: runway, filled: true }), "on the runway");
});

test("entryPoint: trucks start at an on-map depot, enter at the edge from an off-map one, and don't run when their road misses the map", () => {
  const box = { x0: -1, x1: 1, y0: -1, y1: 1 };
  // Both on the map: the depot itself.
  assert.deepEqual(entryPoint({ x: 0.5, y: 0.5 }, { x: -0.5, y: 0 }, box), { x: 0.5, y: 0.5 });
  // Depot off to the west, goal on the map: just inside the west edge, on the line to the goal.
  const e = entryPoint({ x: -3, y: 0 }, { x: 0, y: 0 }, box);
  assert.ok(e && e.x >= -1 && e.x < -0.9 && e.y === 0, JSON.stringify(e));
  // Both off the map, the road between them clear of it: no truck.
  assert.equal(entryPoint({ x: -3, y: 2 }, { x: 3, y: 2 }, box), null);
  assert.equal(entryPoint({ x: -3, y: 0 }, { x: -2, y: 0 }, box), null);
});

test("mercatorProject matches d3's fitted Mercator for a review's map", async () => {
  const { BATTLES } = await import("@/lib/battles");
  const { REGION, regionMap } = await import("@/lib/geo");
  const { geoMercator } = await import("d3-geo");
  for (const b of BATTLES.slice(0, 5)) {
    const m = regionMap(b);
    assert.equal(m.projection.kind, "mercator");
    if (m.projection.kind !== "mercator") return;
    // The reference is fitted the way lib/geo.ts fits the map, not rebuilt from what it returned.
    const { lon0, lon1, lat0, lat1 } = b.region;
    const d3 = geoMercator().fitExtent(
      [
        [40, 30],
        [REGION.w - 40, REGION.h - 30]
      ],
      {
        type: "MultiPoint",
        coordinates: [
          [lon0, lat0],
          [lon1, lat1],
          [lon0, lat1],
          [lon1, lat0]
        ]
      }
    );
    for (const at of [
      [lon0, lat0],
      [lon1, lat1],
      [(lon0 + lon1) / 2, (lat0 + lat1) / 2]
    ] as [number, number][]) {
      const ours = mercatorProject(m.projection, at);
      const theirs = d3(at)!;
      assert.ok(Math.abs(ours.x - theirs[0]) < 1e-6 && Math.abs(ours.y - theirs[1]) < 1e-6, `${b.id} ${at}: ${JSON.stringify(ours)} vs ${theirs}`);
    }
  }
});
