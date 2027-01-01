/*
  Operational and command scenes (plan Task 8b): the validators every such
  scene passes (tests/war.test.ts runs them over the real scenes), the
  front morph, and the HQs and bases handed to the features layer.
*/
import { test } from "node:test";
import assert from "node:assert/strict";
import { holes, lerpInto, morphPlan, pairRings, resample, ringArea } from "@/lib/war/morph";
import { coverAt, phaseFeatures, phaseSpan, inPhase, ringProblems, sceneFeatures, validateAir, validateCommand, validateNaval, validateOperational } from "@/lib/war/operational";
import { drawHqTracks, hqTracks } from "@/components/scene-canvas";
import { scenePhases } from "@/components/scene-map";
import type { AirData, CommandData, ForceDef, LonLat, NavalData, OperationalData, RecordMeta, Scene } from "@/lib/war/types";

const FORCES: ForceDef[] = [
  { id: "red", name: "Red Army", bloc: "allies", nations: ["Soviet Union"] },
  { id: "grey", name: "Wehrmacht", bloc: "axis", nations: ["Germany"] },
  { id: "partisans", name: "Partisans", bloc: "resistance", nations: ["Belarus"] },
  { id: "civilians", name: "Civilians", bloc: "civilians", nations: ["Soviet Union"] }
];
const META: RecordMeta = {
  id: "front",
  name: "A front",
  section: "war",
  headings: [["war", "European Theatre", "Eastern Front"]],
  kind: "operational",
  start: "1941-06",
  end: "1942-12",
  at: [30, 55],
  region: { lon0: 20, lon1: 40, lat0: 45, lat1: 60 },
  forces: FORCES,
  enemies: [
    ["red", "grey"],
    ["partisans", "grey"]
  ],
  wikipedia: "https://en.wikipedia.org/wiki/Eastern_Front_(World_War_II)"
};
const SOURCES: Scene["sources"] = [
  { title: "Moscow to Stalingrad", author: "Ziemke and Bauer", year: 1987, kind: "official" },
  { title: "When Titans Clashed", author: "Glantz and House", year: 1995, kind: "published" }
];
const box = (lon0: number, lat0: number, lon1: number, lat1: number): LonLat[] => [
  [lon0, lat0],
  [lon1, lat0],
  [lon1, lat1],
  [lon0, lat1]
];
const MAP = "Ziemke & Bauer, Moscow to Stalingrad (CMH 1987), map 1";

function operational(): OperationalData {
  return {
    bbox: { lon0: 20, lon1: 40, lat0: 45, lat1: 60 },
    land: [box(20, 45, 40, 60)],
    rivers: [],
    labels: [],
    cities: [{ name: "Smolensk", at: [32.05, 54.78] }],
    phases: [
      { date: "1941-06-22", front: { red: [box(30, 45, 40, 60)], grey: [box(20, 45, 30, 60)] }, source: MAP, moves: [{ force: "grey", formation: "Panzergruppe 3", path: [[25, 55], [31, 55]] }], battles: [] },
      { date: "1941-12-05", front: { red: [box(36, 45, 40, 60)], grey: [box(20, 45, 36, 60)] }, source: MAP, moves: [], battles: [{ name: "Moscow", at: [37.6, 55.7], date: "1941-10-02", to: "1942-01-07", ref: "front" }] }
    ],
    hqs: [
      { force: "grey", unit: "HG Mitte", name: "HG Mitte, Rembertów", at: [21.2, 52.25], from: "1941-06-22", to: "1941-08-31", source: "Ziemke and Bauer (CMH 1987), p. 78" },
      { force: "grey", unit: "HG Mitte", name: "HG Mitte, Smolensk", at: [32.05, 54.78], from: "1941-09-01", to: "1942-12-31", source: "Ziemke and Bauer (CMH 1987), p. 78" }
    ],
    bases: [{ force: "red", kind: "port", name: "Kronstadt", at: [29.78, 59.99], source: "Ziemke and Bauer (CMH 1987), p. 233" }],
    partisans: [
      {
        force: "partisans",
        name: "Belarus",
        region: box(26, 52, 30, 55),
        from: "1941-07",
        to: "1942-12",
        source: "Ziemke and Bauer (CMH 1987), map 15",
        actions: [{ date: "1941-07-26", at: [29.0, 54.0], kind: "ambush", name: "Pudoti", text: "A truck column ambushed.", source: "Ziemke and Bauer (CMH 1987), pp. 203-204" }]
      }
    ],
    civilians: [{ kind: "siege", name: "Leningrad", at: [30.32, 59.94], date: "1941-09-08", to: "1944-01-27", text: "The siege.", source: "Glantz, The Siege of Leningrad (2001), p. 179" }]
  };
}

const scene = (data: Scene["data"], kind: Scene["kind"] = "operational"): Scene => ({
  id: "front",
  kind,
  forces: FORCES,
  sources: SOURCES,
  summary: "s",
  outcome: "o",
  aftermath: "a",
  phases: [
    { date: "1941-06-22", title: "Barbarossa", text: "t" },
    { date: "1941-12-05", title: "Moscow", text: "t" }
  ],
  data
});
const known = new Set(["front", "stalingrad", "battle-of-normandy"]);

/* ------------------------------------------------------------ operational */

test("a well-formed operational scene validates", () => {
  assert.deepEqual(validateOperational(scene(operational()), META, known), []);
});

test("operational: phases sorted by date and matching the scene's phases", () => {
  const d = operational();
  d.phases.reverse();
  const problems = validateOperational(scene(d), META, known);
  assert.ok(problems.some((p) => /sorted/.test(p)), problems.join("\n"));
  const e = operational();
  e.phases[1].date = "1941-12-06";
  assert.ok(validateOperational(scene(e), META, known).some((p) => /scene phase/.test(p)));
});

test("operational: every front, move, HQ, base and partisan force is one of the record's, and civilians hold nothing", () => {
  const d = operational();
  d.phases[0].front.blue = [box(20, 45, 21, 46)];
  d.phases[0].moves.push({ force: "nobody", formation: "x", path: [[25, 50], [26, 50]] });
  d.hqs[0].force = "ghost";
  d.phases[1].front.civilians = [box(20, 45, 21, 46)];
  const problems = validateOperational(scene(d), META, known);
  for (const want of [/front.*blue/, /move.*nobody/, /HQ.*ghost/, /civilians/]) assert.ok(problems.some((p) => want.test(p)), `${want}: ${problems.join("\n")}`);
  const e = operational();
  e.partisans![0].force = "red";
  assert.ok(validateOperational(scene(e), META, known).some((p) => /resistance/.test(p)));
});

test("operational: an HQ's dated entries never overlap", () => {
  const d = operational();
  d.hqs[1].from = "1941-08-31";
  assert.ok(validateOperational(scene(d), META, known).some((p) => /overlap/.test(p)));
  // Different units may share dates.
  const e = operational();
  e.hqs[1].unit = "HG Nord";
  e.hqs[1].from = "1941-06-22";
  assert.deepEqual(validateOperational(scene(e), META, known), []);
});

test("operational and command: every dated HQ, base and partisan zone lies inside the record's dates, with one bound or both", () => {
  const spoils: [string, (d: OperationalData) => void, RegExp][] = [
    ["HQ before the record", (d) => (d.hqs[0].from = "1930-01-01"), /Rembertów: dates fall outside the record's dates/],
    ["base to only, not ISO", (d) => (d.bases[0].to = "winter"), /Kronstadt: dates must be ISO/],
    ["base from only, after the record", (d) => (d.bases[0].from = "1950-01-01"), /Kronstadt: dates fall outside the record's dates/],
    ["partisan zone after the record", (d) => (d.partisans![0].to = "1950-01"), /Belarus: dates fall outside the record's dates/]
  ];
  for (const [name, spoil, want] of spoils) {
    const d = operational();
    spoil(d);
    const problems = validateOperational(scene(d), META, known);
    assert.ok(problems.some((p) => want.test(p)), `${name}: ${problems.join("; ")}`);
  }
  const c = command();
  c.hqs[1].to = "1950-01-01";
  assert.ok(validateCommand(scene(c, "command"), META, known).some((p) => /Versailles: dates fall outside the record's dates/.test(p)));
});

test("operational: every placed point lies in the bbox, and the bbox in the record's region", () => {
  for (const spoil of [
    (d: OperationalData) => (d.hqs[0].at = [10, 52]),
    (d: OperationalData) => (d.phases[0].moves[0].path[1] = [41, 55]),
    (d: OperationalData) => (d.phases[1].battles[0].at = [37, 61]),
    (d: OperationalData) => (d.civilians![0].at = [[30, 59], [45, 59]]),
    (d: OperationalData) => (d.partisans![0].actions[0].at = [19, 50]),
    (d: OperationalData) => (d.phases[0].front.red[0][0] = [41, 45]),
    (d: OperationalData) => (d.cities[0].at = [50, 50])
  ]) {
    const d = operational();
    spoil(d);
    assert.ok(validateOperational(scene(d), META, known).some((p) => /outside/.test(p)), spoil.toString());
  }
  const d = operational();
  d.bbox = { lon0: 10, lon1: 40, lat0: 45, lat1: 60 };
  assert.ok(validateOperational(scene(d), META, known).some((p) => /region/.test(p)));
});

test("operational: sources everywhere, a map per phase, battle links that exist, light fronts", () => {
  const short = operational();
  short.phases[0].source = "a map";
  short.hqs[0].source = "a book";
  short.civilians![0].source = "";
  assert.equal(validateOperational(scene(short), META, known).filter((p) => /source/.test(p)).length, 3);
  const two = scene(operational());
  two.sources = [{ title: "Wikipedia", kind: "web" }];
  assert.ok(validateOperational(two, META, known).some((p) => /two sources/.test(p)));
  const web = scene(operational());
  web.sources = [
    { title: "Wikipedia", kind: "web" },
    { title: "Another web page", kind: "web" }
  ];
  assert.ok(validateOperational(web, META, known).some((p) => /published or official/.test(p)));
  const link = operational();
  link.phases[1].battles[0].ref = "nowhere";
  assert.ok(validateOperational(scene(link), META, known).some((p) => /nowhere/.test(p)));
  const heavy = operational();
  heavy.phases[0].front.red = [Array.from({ length: 401 }, (_, i) => [30 + (i % 10), 50] as LonLat)];
  assert.ok(validateOperational(scene(heavy), META, known).some((p) => /400/.test(p)));
});

test("phaseSpan and inPhase: a dated event shows on the phase whose span it falls in, a siege on every phase it lasts through", () => {
  const phases = [{ date: "1941-06-22" }, { date: "1941-12-05" }, { date: "1942-06-28" }];
  assert.deepEqual(phaseSpan(phases, 0), ["1941-06-22", "1941-12-04"]);
  assert.deepEqual(phaseSpan(phases, 2), ["1942-06-28", "9999-12-31"]);
  const siege = { date: "1941-09-08", to: "1944-01-27" };
  assert.deepEqual([0, 1, 2].map((i) => inPhase(siege, phases, i)), [true, true, true]);
  const raid = { date: "1941-07-26" };
  assert.deepEqual([0, 1, 2].map((i) => inPhase(raid, phases, i)), [true, false, false]);
  assert.equal(inPhase({ date: "1941-06-01" }, phases, 0), false);
});

test("sceneFeatures: an operational scene's HQs and bases are features the map layer draws, with their sources", () => {
  const fs = sceneFeatures(scene(operational()));
  assert.equal(fs.length, 3);
  const hq = fs.find((f) => f.name === "HG Mitte, Smolensk")!;
  assert.equal(hq.kind, "army_hq");
  assert.equal(hq.force, "grey");
  assert.equal(hq.unit, "HG Mitte");
  assert.equal(hq.from, "1941-09-01");
  const port = fs.find((f) => f.kind === "port")!;
  assert.ok(port.schematic, "a base is an installation with a schematic layout");
  assert.equal(new Set(fs.map((f) => f.id)).size, fs.length, "unique ids");
});

test("operational: a battle carries its own dates, which fall in its phase or just before it", () => {
  const none = operational();
  (none.phases[1].battles[0] as { date?: string }).date = undefined;
  assert.ok(validateOperational(scene(none), META, known).some((p) => /Moscow: needs its own ISO date/.test(p)));
  const later = operational();
  later.phases[0].battles.push({ name: "Moscow too soon", at: [37.6, 55.7], date: "1941-12-05" });
  assert.ok(validateOperational(scene(later), META, known).some((p) => /Moscow too soon: its dates fall outside the phase/.test(p)));
  const long = operational();
  long.phases[1].battles.push({ name: "Smolensk", at: [32.05, 54.78], date: "1941-07-10", to: "1941-09-10" });
  assert.ok(validateOperational(scene(long), META, known).some((p) => /Smolensk: its dates fall outside/.test(p)), "ended three months before the phase");
  const lead = operational();
  lead.phases[1].battles.push({ name: "Rostov", at: [39.7, 47.2], date: "1941-11-17", to: "1941-12-02" });
  assert.deepEqual(validateOperational(scene(lead), META, known), [], "ended three days before the phase: marked on it");
});

test("operational: a marker that was not a battle says what it was, and its text carries a source", () => {
  const d = operational();
  d.phases[1].battles.push({ name: "Khust taken", at: [37.6, 55.7], date: "1941-12-05", kind: "occupation", text: "Entered without a fight." });
  assert.ok(validateOperational(scene(d), META, known).some((p) => /Khust taken: has text but no source/.test(p)));
  d.phases[1].battles[1].source = "Magocsi, With Their Backs to the Mountains (2015)";
  assert.deepEqual(validateOperational(scene(d), META, known), []);
  const view = scenePhases(scene(d), META)[1].markers.find((m) => m.name === "Khust taken");
  assert.equal(view?.what, "occupation");
  assert.equal(view?.source, "Magocsi, With Their Backs to the Mountains (2015)");
});

test("operational: an operation's arrow never ends on civilians marked in the same phase (spec §11)", () => {
  const d = operational();
  d.phases[1].moves.push({ force: "grey", formation: "18th Army", path: [[29.0, 59.0], [30.25, 59.85]] });
  assert.ok(validateOperational(scene(d), META, known).some((p) => /18th Army: ends within 20 km of the civilians at Leningrad/.test(p)));
  // A route counts along its whole length; civilians not on the phase do not count.
  const r = operational();
  r.civilians!.push({ kind: "evacuation", name: "East", at: [[32, 50], [36, 52]], date: "1941-07", to: "1941-12", text: "Out.", source: "Manley, To the Tashkent Station (2009)" });
  r.phases[0].moves.push({ force: "grey", formation: "Panzer Group 1", path: [[25, 50], [34, 51.05]] });
  assert.ok(validateOperational(scene(r), META, known).some((p) => /Panzer Group 1: ends within/.test(p)));
  r.phases[0].moves[1].path[1] = [34, 50];
  assert.deepEqual(validateOperational(scene(r), META, known), []);
});

test("operational: each partisan action lies in its zone and its dates; a group without an outline holds the rest", () => {
  const out = operational();
  out.partisans![0].actions[0].at = [33, 54];
  assert.ok(validateOperational(scene(out), META, known).some((p) => /Pudoti: lies \d+ km outside its zone Belarus/.test(p)));
  const near = operational();
  near.partisans![0].actions[0].at = [30.1, 54.0];
  assert.deepEqual(validateOperational(scene(near), META, known), [], "7 km outside an approximate outline: allowed");
  const early = operational();
  early.partisans![0].from = "1942";
  assert.ok(validateOperational(scene(early), META, known).some((p) => /Pudoti: falls outside its zone's dates/.test(p)));
  const loose = operational();
  delete loose.partisans![0].region;
  loose.partisans![0].actions[0].at = [33, 54];
  assert.deepEqual(validateOperational(scene(loose), META, known), []);
});

test("a supreme command's HQ is a command post; a phase shows only the HQs in place on its date", () => {
  const d = operational();
  d.hqs.push({ force: "grey", kind: "command_post", unit: "Führer HQ", name: "Wolfsschanze", at: [21.5, 54.08], from: "1941-06-24", to: "1944-11-20", source: "Ziemke and Bauer (CMH 1987), p. 55" });
  const fs = sceneFeatures(scene(d));
  assert.equal(fs.find((f) => f.name === "Wolfsschanze")!.kind, "command_post");
  const on = phaseFeatures(fs, "1941-06-22").map((f) => f.name);
  assert.ok(!on.includes("Wolfsschanze"), "set up two days after the phase's date: not on its map");
  assert.ok(on.includes("HG Mitte, Rembertów"));
  assert.ok(phaseFeatures(fs, "1941-06-24").some((f) => f.name === "Wolfsschanze"), "from its first day");
  assert.ok(phaseFeatures(fs, "1944-11-20").some((f) => f.name === "Wolfsschanze"), "to its last day, inclusive");
  // An HQ that moved is at one place on any date: its old place up to its last day, its new one from its first.
  assert.deepEqual(phaseFeatures(fs, "1941-08-31").map((f) => f.name).filter((n) => n.startsWith("HG Mitte")), ["HG Mitte, Rembertów"]);
  assert.deepEqual(phaseFeatures(fs, "1941-09-01").map((f) => f.name).filter((n) => n.startsWith("HG Mitte")), ["HG Mitte, Smolensk"]);
});

test("HQ tracks: each HQ that moved, its places in date order, drawn only up to the phase on show", () => {
  const tracks = hqTracks(scene(operational()), ([x, y]) => ({ x, y }));
  assert.equal(tracks.length, 1, "HG Mitte moved; the port is no HQ");
  assert.deepEqual(tracks[0].map((s) => s.from), ["1941-06-22", "1941-09-01"]);
  const calls: string[] = [];
  const ctx = new Proxy({}, { get: (_, k) => (typeof k === "string" && /^(save|restore|beginPath|stroke|setLineDash)$/.test(k) ? () => {} : k === "moveTo" || k === "lineTo" ? (x: number, y: number) => calls.push(`${String(k)} ${x},${y}`) : undefined), set: () => true }) as unknown as CanvasRenderingContext2D;
  drawHqTracks(ctx, tracks, "1941-08-31", "#000", 1);
  assert.deepEqual(calls, [], "before the move: no track");
  drawHqTracks(ctx, tracks, "1941-12-05", "#000", 1);
  assert.deepEqual(calls, ["moveTo 21.2,52.25", "lineTo 32.05,54.78"]);
});

/* ---------------------------------------------------------------- command */

function command(): CommandData {
  return {
    bbox: { lon0: 20, lon1: 40, lat0: 45, lat1: 60 },
    land: [box(20, 45, 40, 60)],
    labels: [],
    areas: [
      { date: "1941-06-22", area: [box(30, 50, 32, 52)], source: MAP },
      { date: "1941-12-05", area: [box(30, 50, 35, 55)], source: MAP }
    ],
    hqs: [
      { unit: "Main", name: "Main, London", at: [30, 50], from: "1941-06-22", to: "1941-09-30", source: "Pogue, The Supreme Command (CMH 1954), p. 96" },
      { unit: "Main", name: "Main, Versailles", at: [31, 51], from: "1941-10-01", to: "1941-12-31", source: "Pogue, The Supreme Command (CMH 1954), p. 278" }
    ],
    subordinate: ["battle-of-normandy"]
  };
}

test("a well-formed command scene validates", () => {
  assert.deepEqual(validateCommand(scene(command(), "command"), META, known), []);
});

test("command: areas sorted, HQ moves never overlap, points in the bbox, subordinates are records", () => {
  const a = command();
  a.areas.reverse();
  assert.ok(validateCommand(scene(a, "command"), META, known).some((p) => /sorted/.test(p)));
  const b = command();
  b.hqs[1].from = "1941-09-30";
  assert.ok(validateCommand(scene(b, "command"), META, known).some((p) => /overlap/.test(p)));
  const c = command();
  c.hqs[0].at = [50, 50];
  assert.ok(validateCommand(scene(c, "command"), META, known).some((p) => /outside/.test(p)));
  const d = command();
  d.subordinate.push("no-such-record");
  assert.ok(validateCommand(scene(d, "command"), META, known).some((p) => /no-such-record/.test(p)));
  const e = command();
  e.hqs[0].from = "1942-01-01";
  assert.ok(validateCommand(scene(e, "command"), META, known).some((p) => /later/.test(p)));
});

test("sceneFeatures: a command scene's HQs are command posts", () => {
  const fs = sceneFeatures(scene(command(), "command"));
  assert.equal(fs.length, 2);
  assert.ok(fs.every((f) => f.kind === "command_post" && f.source.length >= 10));
});

/* ------------------------------------------------------------------ morph */

const sq = (x: number, y: number, s: number) => [
  { x, y },
  { x: x + s, y },
  { x: x + s, y: y + s },
  { x, y: y + s }
];

test("resample spaces n points evenly round a ring", () => {
  const r = resample(sq(0, 0, 4), 8);
  assert.equal(r.length, 8);
  // Perimeter 16, so every 2 units: the corners and the edge midpoints.
  for (let i = 0; i < 8; i++) {
    const a = r[i];
    const b = r[(i + 1) % 8];
    assert.ok(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - 2) < 1e-9, `step ${i}`);
  }
});

test("morphPlan: a square grows into a bigger one through the halfway square, keeping its winding", () => {
  const plan = morphPlan([sq(0, 0, 2)], [sq(0, 0, 4)], 16);
  assert.equal(plan.length, 1);
  const out = plan.map((p) => new Float64Array(p.a.length));
  lerpInto(plan, 0, out);
  assert.ok(Math.abs(ringArea(out[0]) - 4) < 1e-9);
  lerpInto(plan, 1, out);
  assert.ok(Math.abs(ringArea(out[0]) - 16) < 1e-9);
  lerpInto(plan, 0.5, out);
  assert.ok(Math.abs(ringArea(out[0]) - 9) < 1e-9, `area ${ringArea(out[0])}`);
  // A ring wound the other way is turned round first, so the morph never folds through itself.
  const back = morphPlan([sq(0, 0, 2)], [[...sq(0, 0, 4)].reverse()], 16);
  const mid = [new Float64Array(back[0].a.length)];
  lerpInto(back, 0.5, mid);
  assert.ok(Math.abs(Math.abs(ringArea(mid[0])) - 9) < 1e-9);
});

test("morphPlan: rings pair by nearness; one that appears grows from its centre, one that goes shrinks to its centre", () => {
  const plan = morphPlan([sq(0, 0, 2), sq(10, 0, 2)], [sq(10.5, 0, 2), sq(0, 20, 2)], 8);
  assert.equal(plan.length, 3);
  const out = plan.map((p) => new Float64Array(p.a.length));
  lerpInto(plan, 0, out);
  const areas0 = out.map((r) => Math.abs(ringArea(r)));
  lerpInto(plan, 1, out);
  const areas1 = out.map((r) => Math.abs(ringArea(r)));
  // The ring at x=10 moves to x=10.5; the one at x=0 vanishes; a new one appears at y=20.
  assert.deepEqual(areas0.map((a) => Math.round(a)), [4, 4, 0]);
  assert.deepEqual(areas1.map((a) => Math.round(a)), [4, 0, 4]);
  const meanX = (r: Float64Array) => r.filter((_, i) => i % 2 === 0).reduce((s, v) => s + v, 0) / (r.length / 2);
  assert.ok(Math.abs(meanX(plan[0].b) - meanX(plan[0].a) - 0.5) < 1e-9, "the matched ring moves half a unit east");
});

test("pairRings: like with like: a big front never pairs with a small pocket elsewhere, a hole only with a hole", () => {
  // Phase A: a big front and a small pocket far east of it. Phase B: the front shrunk a little, and a small pocket west of it.
  const A = [sq(0, 0, 10), sq(30, 0, 1)];
  const B = [sq(0, 0, 9), sq(-12, 0, 1)];
  assert.deepEqual(pairRings(A, B), [[0, 0]], "the front pairs with the front; the far pocket closes and the new one opens");
  // A hole (a pocket inside the ground) pairs with the next phase's hole, never with the ground round it.
  const withHole = [sq(0, 0, 10), sq(4, 4, 1)];
  const noHole = [sq(0, 0, 10)];
  assert.deepEqual(holes(withHole), [false, true]);
  assert.deepEqual(pairRings(withHole, [sq(0, 0, 10), sq(4.2, 4, 1)]), [[0, 0], [1, 1]]);
  assert.deepEqual(pairRings(noHole, withHole), [[0, 0]], "the new hole opens at its centre");
  assert.deepEqual(pairRings([sq(0, 0, 10), sq(4, 4, 1)], [sq(0, 0, 10), sq(20, 20, 1)]), [[0, 0]], "the hole closes rather than pair with ground elsewhere");
  // A ring that grows a lot pairs when it lies inside what it becomes (a beachhead into a lodgement).
  assert.deepEqual(pairRings([sq(1, 1, 1)], [sq(0, 0, 10)]), [[0, 0]]);
});

test("fronts and areas are simple rings: one that crosses itself is reported (the even-odd fill would leave a hole)", () => {
  const bow: LonLat[] = [[30, 50], [34, 54], [34, 50], [30, 54]];
  const d = operational();
  d.phases[0].front.red = [bow];
  assert.ok(validateOperational(scene(d), META, known).some((p) => /crosses itself/.test(p) && /red/.test(p)));
  const c = command();
  c.areas[0].area = [bow];
  assert.ok(validateCommand(scene(c, "command"), META, known).some((p) => /crosses itself/.test(p)));
});

test("rings of one ground never cross each other, and a pocket lies wholly inside or wholly outside each other ring", () => {
  const big: LonLat[] = [[30, 50], [36, 50], [36, 56], [30, 56]];
  // Wholly inside (a hole), wholly outside (a separate piece), and sharing a corner: all fine.
  assert.deepEqual(ringProblems("t", [big, [[31, 51], [32, 51], [32, 52], [31, 52]], [[37, 50], [38, 50], [38, 51], [37, 51]]]), []);
  assert.deepEqual(ringProblems("t", [big, [[36, 56], [38, 56], [38, 58], [36, 58]]]), []);
  // Touching at its own first and last point is no self-crossing either.
  assert.deepEqual(ringProblems("t", [[[30, 50], [32, 50], [31, 52]]]), []);
  // A pocket across the edge of the ground around it: its edges cross the ground's.
  assert.ok(ringProblems("t", [big, [[35, 51], [37, 51], [37, 52], [35, 52]]]).some((p) => /rings 0 and 1 cross/.test(p)));
  // A ring with a corner on the edge and its other corners on both sides: partly inside.
  const straddle: LonLat[] = [[36, 53], [37, 52], [36.5, 53], [35, 54]];
  const problems = ringProblems("t", [big, straddle]);
  assert.ok(problems.length > 0, "a ring straddling the edge is reported");
  // The validators run the check on every phase's fronts and every command area.
  const d = operational();
  d.phases[0].front.red = [big, [[35, 51], [37, 51], [37, 52], [35, 52]]];
  assert.ok(validateOperational(scene(d), META, known).some((p) => /cross each other/.test(p) && /red/.test(p)));
});

/* ------------------------------------------------------------ naval (8c) */

const SEA_FORCES: ForceDef[] = [
  { id: "allies", name: "Allies", bloc: "allies", nations: ["United Kingdom"] },
  { id: "axis", name: "Germany", bloc: "axis", nations: ["Germany"] },
  { id: "civilians", name: "Merchant seamen", bloc: "civilians", nations: ["United Kingdom"] }
];
const SEA_META: RecordMeta = {
  ...META,
  id: "sea",
  kind: "naval",
  start: "1939-09-03",
  end: "1945-05-08",
  region: { lon0: -80, lon1: 20, lat0: 0, lat1: 72 },
  forces: SEA_FORCES,
  enemies: [["allies", "axis"]]
};
const SEA_PHASES = [
  { date: "1940-07-01", title: "Happy time" },
  { date: "1943-05-01", title: "Black May" }
];

function naval(): NavalData {
  return {
    bbox: { lon0: -60, lon1: 10, lat0: 30, lat1: 65 },
    land: [box(-10, 50, 2, 59)],
    labels: [{ text: "Atlantic", at: [-30, 50], kind: "sea" }],
    phases: SEA_PHASES.map((p) => ({ ...p })),
    ports: [
      { force: "allies", name: "Liverpool", at: [-3, 53.4], source: "Roskill, The War at Sea, vol. I (HMSO 1954), p. 92" },
      { force: "axis", kind: "naval_base", name: "Lorient", at: [-3.37, 47.73], from: "1940-07-07", to: "1944-09-05", source: "uboat.net, U-boat bases: Lorient" }
    ],
    hqs: [
      { force: "allies", unit: "Western Approaches", name: "Western Approaches, Plymouth", at: [-4.17, 50.37], from: "1939-09-03", to: "1941-02-06", source: "Roskill, The War at Sea, vol. I (HMSO 1954), p. 359" },
      { force: "allies", unit: "Western Approaches", name: "Western Approaches, Derby House", at: [-2.99, 53.41], from: "1941-02-07", to: "1945-05-08", source: "Roskill, The War at Sea, vol. I (HMSO 1954), p. 359" }
    ],
    airCover: [
      { force: "allies", from: "1939-09-03", to: "1942-12-31", area: [box(-20, 48, -2, 60)], source: "Roskill, vol. II, map 20 (approximate)" },
      { force: "allies", from: "1943-01-01", to: "1945-05-08", area: [box(-40, 45, -2, 62)], source: "Roskill, vol. II, map 40 (approximate)" }
    ],
    convoys: [
      { name: "SC 7", force: "allies", route: [[-58, 46], [-20, 57.5], [-3.2, 53.5]], date: "1940-10-05", to: "1940-10-21", escorts: ["Scarborough"], ships: 35, lost: 20, source: "uboat.net, Convoy battles: SC 7" }
    ],
    groups: [{ force: "axis", name: "Bismarck", kind: "battle", path: [[5.2, 60.3], [-31.8, 63.3], [-16.2, 48.2]], date: "1941-05-21", to: "1941-05-27", source: "Roskill, vol. I, maps 30-33" }],
    sinkings: [{ date: "1940-10-18", at: [-11, 57.3], name: "Assyrian", force: "allies", text: "Commodore's ship of SC 7.", source: "uboat.net, ships hit: Assyrian" }]
  };
}
const navalScene = (d: NavalData): Scene => ({ ...scene(d, "naval"), id: "sea", forces: SEA_FORCES, phases: SEA_PHASES.map((p) => ({ ...p, text: "t" })) });

test("a well-formed naval scene validates", () => {
  assert.deepEqual(validateNaval(navalScene(naval()), SEA_META), []);
});

test("naval: phases sorted, the scene's own, inside the record's dates", () => {
  const d = naval();
  d.phases.reverse();
  assert.ok(validateNaval(navalScene(d), SEA_META).some((p) => /sorted/.test(p)));
  const s = navalScene(naval());
  s.phases[1].date = "1946-01-01";
  (s.data as NavalData).phases[1].date = "1946-01-01";
  assert.ok(validateNaval(s, SEA_META).some((p) => /outside the record's dates/.test(p)));
  const t = navalScene(naval());
  (t.data as NavalData).phases[0].title = "Something else";
  assert.ok(validateNaval(t, SEA_META).some((p) => /scene phase/.test(p)));
});

test("naval: forces known, never civilians, on every port, HQ, cover, convoy, group and sinking", () => {
  for (const spoil of [
    (d: NavalData) => (d.ports[0].force = "ghost"),
    (d: NavalData) => (d.hqs![0].force = "ghost"),
    (d: NavalData) => (d.airCover[0].force = "ghost"),
    (d: NavalData) => (d.convoys[0].force = "ghost"),
    (d: NavalData) => (d.groups[0].force = "ghost"),
    (d: NavalData) => (d.sinkings[0].force = "ghost")
  ]) {
    const d = naval();
    spoil(d);
    assert.ok(validateNaval(navalScene(d), SEA_META).some((p) => /ghost is not one of the record's/.test(p)), spoil.toString());
  }
  const c = naval();
  c.convoys[0].force = "civilians";
  assert.ok(validateNaval(navalScene(c), SEA_META).some((p) => /civilians/.test(p)));
});

test("naval: a convoy loses no more ships than it had, and its dates are its own, ISO and in the record", () => {
  const d = naval();
  d.convoys[0].lost = 36;
  assert.ok(validateNaval(navalScene(d), SEA_META).some((p) => /SC 7: lost 36 of 35/.test(p)));
  const e = naval();
  e.convoys[0].to = "1940-10-01";
  assert.ok(validateNaval(navalScene(e), SEA_META).some((p) => /SC 7: from is later than to/.test(p)));
  const f = naval();
  f.sinkings[0].date = "1938-01-01";
  assert.ok(validateNaval(navalScene(f), SEA_META).some((p) => /Assyrian.*outside the record's dates/.test(p)));
  const g = naval();
  g.groups[0].date = "May 1941";
  assert.ok(validateNaval(navalScene(g), SEA_META).some((p) => /Bismarck: dates must be ISO/.test(p)));
});

test("naval: every point in the bbox, every placed thing sourced, two sources one published", () => {
  for (const spoil of [
    (d: NavalData) => (d.ports[0].at = [15, 53]),
    (d: NavalData) => (d.convoys[0].route[0] = [-70, 46]),
    (d: NavalData) => (d.convoys[0].at = [-70, 46]),
    (d: NavalData) => (d.groups[0].path[0] = [12, 60]),
    (d: NavalData) => (d.sinkings[0].at = [-11, 67]),
    (d: NavalData) => (d.airCover[0].area[0][0] = [-61, 48]),
    (d: NavalData) => (d.labels[0].at = [-70, 50])
  ]) {
    const d = naval();
    spoil(d);
    assert.ok(validateNaval(navalScene(d), SEA_META).some((p) => /outside/.test(p)), spoil.toString());
  }
  const s = naval();
  s.ports[0].source = "a book";
  s.convoys[0].source = "";
  s.sinkings[0].source = "x";
  s.airCover[0].source = "";
  assert.equal(validateNaval(navalScene(s), SEA_META).filter((p) => /source/.test(p)).length, 4);
  const web = navalScene(naval());
  web.sources = [{ title: "uboat.net", kind: "web" }];
  const p = validateNaval(web, SEA_META);
  assert.ok(p.some((x) => /two sources/.test(x)) && p.some((x) => /published or official/.test(x)));
});

test("naval: air cover rings pass the ring checks on every date they show together", () => {
  const bow: LonLat[] = [[-20, 48], [-5, 58], [-5, 48], [-20, 58]];
  const d = naval();
  d.airCover[0].area = [bow];
  assert.ok(validateNaval(navalScene(d), SEA_META).some((p) => /crosses itself/.test(p)));
  // Two entries of one force in place together must not cross each other.
  const e = naval();
  e.airCover.push({ force: "allies", from: "1940-01-01", to: "1940-12-31", area: [box(-25, 50, -15, 52)], source: "Roskill, vol. I (approximate)" });
  assert.ok(validateNaval(navalScene(e), SEA_META).some((p) => /cross each other/.test(p)));
  // A hole wholly inside is fine (the gap in the cover).
  const f = naval();
  f.airCover[1].area.push(box(-30, 50, -25, 55));
  assert.deepEqual(validateNaval(navalScene(f), SEA_META), []);
});

test("naval: ports and HQs are features shown only between their own dates", () => {
  const fs = sceneFeatures(navalScene(naval()));
  assert.equal(fs.length, 4);
  assert.equal(fs.find((f) => f.name === "Lorient")!.kind, "naval_base");
  assert.equal(fs.find((f) => f.name === "Liverpool")!.kind, "port");
  assert.equal(fs.find((f) => f.name === "Western Approaches, Derby House")!.kind, "command_post");
  assert.ok(fs.every((f) => f.source.length >= 10));
  assert.ok(!phaseFeatures(fs, "1940-07-01").some((f) => f.name === "Lorient"), "the first boat came in on 7 July");
  assert.ok(phaseFeatures(fs, "1943-05-01").some((f) => f.name === "Lorient"));
  const d = naval();
  d.hqs![1].from = "1941-02-06";
  assert.ok(validateNaval(navalScene(d), SEA_META).some((p) => /overlap/.test(p)));
});

test("naval: the air cover on show at a date is every entry in place on it, per force", () => {
  const d = naval();
  assert.equal(coverAt(d.airCover, "allies", "1940-07-01").length, 1);
  assert.deepEqual(coverAt(d.airCover, "allies", "1943-05-01")[0][0], [-40, 45]);
  assert.equal(coverAt(d.airCover, "axis", "1943-05-01").length, 0);
});

test("naval: every dated port, HQ and air cover is ISO, in order and inside the record's dates, with one bound or both", () => {
  const spoils: [string, (d: NavalData) => void, RegExp][] = [
    ["port from only, not ISO", (d) => (d.ports[0].from = "summer 1940"), /Liverpool: dates must be ISO/],
    ["port to only, after the record", (d) => (d.ports[0].to = "1950-01-01"), /Liverpool: dates fall outside the record's dates/],
    ["port both, outside the record", (d) => ((d.ports[1].from = "1930-01-01"), (d.ports[1].to = "1950-01-01")), /Lorient: dates fall outside the record's dates/],
    ["air cover after the record", (d) => (d.airCover[1].to = "1950-01-01"), /air cover 1.*outside the record's dates/],
    ["HQ before the record", (d) => (d.hqs![0].from = "1930-01-01"), /Plymouth: dates fall outside the record's dates/]
  ];
  for (const [name, spoil, want] of spoils) {
    const d = naval();
    spoil(d);
    const problems = validateNaval(navalScene(d), SEA_META);
    assert.ok(problems.some((p) => want.test(p)), `${name}: ${problems.join("; ")}`);
  }
  // A month counts when it overlaps the record: an HQ "from 1939-09" in a record from 3 September 1939.
  const m = naval();
  m.hqs![0].from = "1939-09";
  assert.deepEqual(validateNaval(navalScene(m), SEA_META), []);
});

/* -------------------------------------------------------------- air (8c) */

const AIR_FORCES: ForceDef[] = [
  { id: "raf", name: "United Kingdom", bloc: "allies", nations: ["United Kingdom"] },
  { id: "germany", name: "Germany", bloc: "axis", nations: ["Germany"] },
  { id: "civilians", name: "Civilians", bloc: "civilians", nations: ["Britain"] }
];
const AIR_META: RecordMeta = {
  ...META,
  id: "sky",
  kind: "air",
  start: "1940-07",
  end: "1940-10",
  region: { lon0: -8, lon1: 12, lat0: 47, lat1: 60 },
  forces: AIR_FORCES,
  enemies: [["raf", "germany"]]
};
const AIR_PHASES = [
  { date: "1940-07-10", title: "The Channel battles" },
  { date: "1940-09-07", title: "London" }
];

function air(): AirData {
  return {
    bbox: { lon0: -6, lon1: 11, lat0: 47.5, lat1: 60 },
    land: [box(-6, 50, 2, 58)],
    labels: [],
    phases: AIR_PHASES.map((p) => ({ ...p })),
    bases: [
      { force: "raf", name: "Kenley", kind: "fighter", at: [-0.095, 51.3036], source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 199" },
      { force: "raf", name: "Ventnor", kind: "radar", at: [-1.1987, 50.6035], source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 185" },
      { force: "germany", name: "Cormeilles-en-Vexin", kind: "bomber", unit: "KG 76", at: [2.04, 49.1], source: "de Zeng et al., Bomber Units of the Luftwaffe (2007)" }
    ],
    hqs: [{ force: "raf", name: "Fighter Command, Bentley Priory", at: [-0.334, 51.627], from: "1940-07", to: "1940-10", source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 152" }],
    raids: [
      { date: "1940-08-18", force: "germany", from: "Cormeilles-en-Vexin", target: "Kenley", aircraft: 48, lost: 4, route: [[2.04, 49.1], [0.25, 50.74], [-0.095, 51.3036]], source: "Price, The Hardest Day (2010), pp. 62-73" },
      { date: "1940-09-07", force: "germany", from: "Pas-de-Calais airfields", target: "London docks", aircraft: 348, lost: 41, route: [[1.8, 50.9], [0.0, 51.5]], source: "Collier, The Defence of the United Kingdom (HMSO 1957), pp. 235-237" }
    ],
    targets: [{ name: "London docks", at: [0.0, 51.5], kind: "port", civilians: "About 430 killed on 7 September (IWM).", source: "Collier, The Defence of the United Kingdom (HMSO 1957), pp. 239-240" }]
  };
}
const airScene = (d: AirData): Scene => ({ ...scene(d, "air"), id: "sky", forces: AIR_FORCES, phases: AIR_PHASES.map((p) => ({ ...p, text: "t" })) });

test("a well-formed air scene validates", () => {
  assert.deepEqual(validateAir(airScene(air()), AIR_META), []);
});

test("air: a raid loses no more aircraft than it sent, flies on its own date in the record, at a target or base of the scene", () => {
  const d = air();
  d.raids[0].lost = 49;
  assert.ok(validateAir(airScene(d), AIR_META).some((p) => /lost 49 of 48/.test(p)));
  const e = air();
  e.raids[1].date = "1940-11-14";
  assert.ok(validateAir(airScene(e), AIR_META).some((p) => /outside the record's dates/.test(p)));
  const f = air();
  f.raids[1].target = "Coventry";
  assert.ok(validateAir(airScene(f), AIR_META).some((p) => /Coventry is no target or base/.test(p)));
  const g = air();
  g.raids[0].force = "civilians";
  assert.ok(validateAir(airScene(g), AIR_META).some((p) => /civilians/.test(p)));
});

test("air: every target is raided, every point in the bbox, every base, raid and target sourced", () => {
  const d = air();
  d.targets.push({ name: "Coventry", at: [-1.51, 52.41], kind: "city", source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 261" });
  assert.ok(validateAir(airScene(d), AIR_META).some((p) => /Coventry: no raid/.test(p)));
  for (const spoil of [
    (x: AirData) => (x.bases[0].at = [-7, 51]),
    (x: AirData) => (x.raids[0].route[0] = [12, 49]),
    (x: AirData) => (x.targets[0].at = [0, 61]),
    (x: AirData) => (x.hqs![0].at = [-7, 51])
  ]) {
    const x = air();
    spoil(x);
    assert.ok(validateAir(airScene(x), AIR_META).some((p) => /outside/.test(p)), spoil.toString());
  }
  const s = air();
  s.bases[1].source = "radar";
  s.raids[0].source = "";
  s.targets[0].source = "IWM";
  assert.equal(validateAir(airScene(s), AIR_META).filter((p) => /source/.test(p)).length, 3);
  const k = air();
  k.bases[0].force = "ghost";
  assert.ok(validateAir(airScene(k), AIR_META).some((p) => /ghost is not one of the record's/.test(p)));
});

test("air: every dated base and HQ is ISO and inside the record's dates, with one bound or both", () => {
  const spoils: [string, (d: AirData) => void, RegExp][] = [
    ["base from only, not ISO", (d) => (d.bases[1].from = "late August"), /Ventnor: dates must be ISO/],
    ["base to only, after the record", (d) => (d.bases[1].to = "1941-03-01"), /Ventnor: dates fall outside the record's dates/],
    ["HQ before the record", (d) => (d.hqs![0].from = "1930-01-01"), /Bentley Priory: dates fall outside the record's dates/]
  ];
  for (const [name, spoil, want] of spoils) {
    const d = air();
    spoil(d);
    const problems = validateAir(airScene(d), AIR_META);
    assert.ok(problems.some((p) => want.test(p)), `${name}: ${problems.join("; ")}`);
  }
});

test("air: a raid on a base or radar station falls inside that place's own dates", () => {
  const d = air();
  d.bases[1].to = "1940-08-12";
  d.raids.push({ date: "1940-08-12", force: "germany", from: "Cormeilles-en-Vexin", target: "Ventnor", aircraft: 15, lost: 0, route: [[2.04, 49.1], [-1.1987, 50.6035]], source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 185" });
  assert.deepEqual(validateAir(airScene(d), AIR_META), []);
  d.raids[2].date = "1940-08-25";
  assert.ok(validateAir(airScene(d), AIR_META).some((p) => /Ventnor, 1940-08-25: Ventnor is not in place on that date/.test(p)));
  // A base back in place later (two entries of one name) can be raided again.
  d.bases.push({ ...d.bases[1], from: "1940-09-01", to: undefined });
  d.raids[2].date = "1940-09-02";
  assert.deepEqual(validateAir(airScene(d), AIR_META), []);
});

test("air: a city target says what the raids cost its civilians", () => {
  const d = air();
  d.targets.push({ name: "Coventry", at: [-1.51, 52.41], kind: "city", source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 261" });
  d.raids.push({ date: "1940-08-25", force: "germany", from: "Cormeilles-en-Vexin", target: "Coventry", aircraft: 10, lost: 1, route: [[2.04, 49.1], [-1.51, 52.41]], source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 261" });
  assert.ok(validateAir(airScene(d), AIR_META).some((p) => /target Coventry: a city needs its civilians/.test(p)));
  d.targets[1].civilians = "A few killed (Collier).";
  assert.deepEqual(validateAir(airScene(d), AIR_META), []);
});

test("air: two raids on one place on one day are told apart by their time of day", () => {
  const d = air();
  d.raids.push({ ...d.raids[1], aircraft: 100, lost: 5 });
  assert.ok(validateAir(airScene(d), AIR_META).some((p) => /London docks, 1940-09-07: two raids on one place on one day need their times/.test(p)));
  d.raids[1].time = "afternoon";
  d.raids[2].time = "night";
  assert.deepEqual(validateAir(airScene(d), AIR_META), []);
  const ph = scenePhases(airScene(d), AIR_META)[1];
  const raids = ph.markers.filter((m) => m.kind === "raid");
  assert.deepEqual(raids.map((m) => m.name).sort(), ["Raid on London docks (afternoon)", "Raid on London docks (night)"]);
  assert.deepEqual(raids.map((m) => m.when), ["7 September 1940", "7 September 1940"]);
  assert.equal(new Set(raids.map((m) => m.id)).size, 2);
  // The place bombed is listed once, with its day once.
  const docks = ph.markers.filter((m) => m.kind === "target");
  assert.equal(docks.length, 1);
  assert.equal(docks[0].when, "7 September 1940");
});

test("air: a city bombed stays on the map from its first raid to the end; other targets only while a raid on them is on show", () => {
  const PH = [
    { date: "1940-07-10", title: "The Channel battles" },
    { date: "1940-08-13", title: "Adlertag" },
    { date: "1940-09-07", title: "London" },
    { date: "1940-10-31", title: "The end" }
  ];
  const d = air();
  d.phases = PH.map((p) => ({ ...p }));
  d.targets.push({ name: "London", at: [-0.12, 51.51], kind: "city", civilians: "The Blitz on London (Titmuss).", source: "Titmuss, Problems of Social Policy (HMSO 1950), Appendix 8" });
  const london = (date: string) => ({ date, force: "germany", from: "Pas-de-Calais airfields", target: "London", aircraft: 100, lost: 5, route: [[1.8, 50.9], [-0.12, 51.51]] as LonLat[], source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 245" });
  d.raids.push(london("1940-08-24"), london("1940-09-15"), london("1940-09-15"));
  d.raids[3].time = "midday";
  d.raids[4].time = "afternoon";
  const s: Scene = { ...airScene(d), phases: PH.map((p) => ({ ...p, text: "t" })) };
  assert.deepEqual(validateAir(s, AIR_META), []);
  const views = scenePhases(s, AIR_META);
  const target = (i: number, name: string) => views[i].markers.find((m) => m.kind === "target" && m.name === name);
  assert.equal(target(0, "London"), undefined, "not before its first raid");
  assert.equal(target(1, "London")?.when, "24 August 1940");
  assert.equal(target(2, "London")?.when, "24 August 1940; 15 September 1940");
  assert.equal(target(3, "London")?.when, "24 August 1940; 15 September 1940", "still there when no raid is on show");
  // The docks (a port) show only on the phase of their raid.
  assert.ok(target(2, "London docks"));
  assert.equal(target(3, "London docks"), undefined);
});

test("air: bases are features of their kind (airfields, radar, flak), HQs command posts", () => {
  const d = air();
  d.bases.push({ force: "raf", name: "Thames flak", kind: "flak", at: [0.5, 51.5], from: "1940-08-01", source: "Collier, The Defence of the United Kingdom (HMSO 1957), p. 160" });
  const fs = sceneFeatures(airScene(d));
  const kind = (n: string) => fs.find((f) => f.name === n)!.kind;
  assert.equal(kind("Kenley"), "airfield");
  assert.equal(kind("Cormeilles-en-Vexin"), "airfield");
  assert.equal(kind("Ventnor"), "radar");
  assert.equal(kind("Thames flak"), "flak_site");
  assert.equal(kind("Fighter Command, Bentley Priory"), "command_post");
  assert.ok(fs.every((f) => f.schematic || f.kind === "command_post"));
  assert.ok(!phaseFeatures(fs, "1940-07-10").some((f) => f.name === "Thames flak"));
});
