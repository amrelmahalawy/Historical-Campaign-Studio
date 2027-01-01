import { test } from "node:test";
import assert from "node:assert/strict";
import { headline } from "@/lib/landing/headline";
import normandy from "@/lib/war/scenes/battle-of-normandy";
import volcanoRyukyu from "@/lib/war/scenes/volcano-ryukyu";
import type { TacticalData } from "@/lib/war/types";

const NORMANDY = normandy.data as TacticalData;
const IWO = volcanoRyukyu.data as TacticalData;

/** The opening cut to 60 characters at a word boundary, the way the brief words it. */
function cutAtWord(s: string, max = 60) {
  if (s.length <= max) return s;
  const words = s.split(" ");
  let out = "";
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > max - 1) break; // leave room for the ellipsis
    out = next;
  }
  return `${out.replace(/[,;:]$/, "")}…`;
}

test("before any report the headline is the campaign's opening", () => {
  assert.equal(headline([], NORMANDY), cutAtWord(NORMANDY.opening));
  assert.equal(headline([], NORMANDY), NORMANDY.opening);
});

test("a long opening is cut at a word boundary to 60 characters", () => {
  assert.ok(IWO.opening.length > 60, "fixture: Iwo Jima's opening is longer than 60");
  const h = headline([], IWO);
  assert.equal(h, cutAtWord(IWO.opening));
  assert.ok(h.length <= 60);
  assert.ok(IWO.opening.startsWith(h.slice(0, -1)));
});

test("a report naming a town gives a headline naming that town", () => {
  const h = headline([{ time: "6 June 1944, 07:10", text: "Allied Powers capture Carentan", side: "allies" }], NORMANDY);
  assert.match(h, /Carentan/);
  assert.ok(h.length <= 60);
});

test("the latest objective-related report wins over newer chatter and older objectives", () => {
  const reports = [
    { time: "06:40", text: "Panzer IVs of 21st Panzer fire on Caen", side: "germany" },
    { time: "06:50", text: "Allied Powers capture Bayeux", side: "allies" },
    { time: "07:00", text: "Spitfires of No. 602 Squadron attack near the coast", side: "allies" }
  ];
  const h = headline(reports, NORMANDY);
  assert.match(h, /Bayeux/);
  assert.doesNotMatch(h, /Caen/);
});

test("a non-objective town still makes a headline", () => {
  const h = headline([{ time: "07:00", text: "Supply train of the Reichsbahn unloads at Lisieux", side: "germany" }], NORMANDY);
  assert.match(h, /Lisieux/);
});

test("reports that name no town leave the opening in place", () => {
  const h = headline([{ time: "07:00", text: "HMS Belfast engages S-boats", side: "allies" }], NORMANDY);
  assert.equal(h, NORMANDY.opening);
});

test("headline never runs past 60 characters", () => {
  const towns = NORMANDY.towns.map((t) => t.name);
  const longSide = "The Combined Allied Expeditionary Force of the Western Front";
  const fixture = [
    `${longSide} capture Sainte-Mère-Église`,
    `${longSide} capture Tilly-sur-Seulles after a long day of very hard fighting`,
    `Panzer IV Ausf. H tanks of the 12th SS Panzer Division Hitlerjugend fire on Villers-Bocage from the ridge`,
    `Typhoon fighter-bombers of No. 245 Squadron Royal Air Force bomb Caen and the bridges over the Orne`,
    `Supply trucks of the 352nd Infantry Division head for Saint-Lô along the road through the bocage`,
    `Grenadiers of the 916th Grenadier Regiment forced back near Pegasus Bridge by British paratroopers`,
    `Ammunition train of the Deutsche Reichsbahn for the 352nd Infantry Division unloads at Bayeux station`,
    `${"Very ".repeat(30)}long report with Carentan at the very end of it`,
    `Sherman tanks of the 8th Armoured Brigade come ashore at Gold and move inland towards Bayeux and Tilly`,
    `A Sainte-Mère-Église Carentan Saint-Lô Bayeux Tilly-sur-Seulles Villers-Bocage Caen list`,
    `${longSide} capture Pegasus Bridge`,
    `Battleship HMS Warspite shells positions near Villers-Bocage with fifteen-inch guns from far offshore`,
    `S-boats of the 9th Flotilla sighted off Arromanches heading west at speed in the early morning mist`,
    `Rangers of the 2nd Ranger Battalion caught and broken up near Isigny while moving on the coast road`,
    `U-984 sunk off Ouistreham by escorts of the Eastern Task Force after a long depth-charge hunt`,
    `${longSide}${longSide} capture Caen`,
    `Bf 109 G-6 fighters of Jagdgeschwader 2 attack near Falaise and Lisieux and Coutances and Valognes`,
    `Jeeps of the 1st Special Air Service raid the airfield near Cherbourg and withdraw towards Valognes`,
    `${towns.join(", ")}`,
    `Heavy fighting along the whole front from Sainte-Mère-Église to Caen and beyond into the night`
  ];
  assert.equal(fixture.length, 20);
  for (const text of fixture) {
    const h = headline([{ time: "07:00", text, side: "allies" }], NORMANDY);
    assert.ok(h.length <= 60, `${h.length}: ${h}`);
    assert.ok(h.length > 0);
  }
});
