/*
  Operation Torch, 8–16 November 1942 (spec §11, "Operational"; plan Task
  8h): the Anglo-American landings in French Morocco and Algeria, the three
  days of French resistance, the rising of the French Resistance in Algiers
  on the night of 7–8 November, the cease-fires and Darlan's agreement of
  13 November.

  Ground: French Morocco (less the Spanish zone, cut off by hand along the
  1912 line) and Algeria from Natural Earth countries (today's borders). The
  beachheads are cut out of it along lines drawn by hand round the ground
  Howe, Northwest Africa (1957), says was held on each date, after his maps
  II–V: approximate, some 5–10 km. The map stops at 4.5°E, as the record's
  region does: the landings at Bougie (11 November) and Bône (12 November)
  lie east of it and are told in the text, not drawn. From 13 November the
  whole of French North Africa is drawn as Allied: by Darlan's agreement
  with Clark the French forces there began to work with the Allies (they
  went on to fight in Tunisia).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { TORCH_LAND } from "./geo/french-north-africa";
import * as T from "./geo/h-torch-fronts";

const HOWE = "Howe, Northwest Africa: Seizing the Initiative in the West (US Army, 1957)";
const DRAWN = (what: string) => `${what}: beachheads drawn by hand after ${HOWE}, maps II–V and chapters VI–XIII: approximate, some 5–10 km`;

const data: OperationalData = {
  bbox: { lon0: -10, lon1: 4.5, lat0: 30, lat1: 38 },
  land: TORCH_LAND,
  rivers: [],
  labels: [
    { text: "Atlantic Ocean", at: [-9.0, 34.5], kind: "sea" },
    { text: "Mediterranean Sea", at: [0.5, 37.3], kind: "sea" },
    { text: "FRENCH MOROCCO", at: [-6.0, 31.8], kind: "country" },
    { text: "ALGERIA", at: [1.5, 33.5], kind: "country" },
    { text: "SPANISH MOROCCO", at: [-5.0, 35.15], kind: "country" },
    { text: "SPAIN", at: [-4.0, 37.6], kind: "country" },
  ],
  cities: [
    { name: "Rabat", at: [-6.84, 34.02], capital: true },
    { name: "Algiers", at: [3.06, 36.75] },
    { name: "Casablanca", at: [-7.6, 33.6] },
    { name: "Fedala", at: [-7.38, 33.7] },
    { name: "Port-Lyautey", at: [-6.58, 34.26] },
    { name: "Safi", at: [-9.24, 32.3] },
    { name: "Marrakech", at: [-7.99, 31.63] },
    { name: "Fès", at: [-5.0, 34.03] },
    { name: "Oran", at: [-0.63, 35.7] },
    { name: "Arzew", at: [-0.32, 35.85] },
    { name: "Gibraltar", at: [-5.35, 36.14] },
    { name: "Blida", at: [2.83, 36.47] },
  ],
  phases: [
    {
      date: "1942-11-08",
      source: DRAWN("The beachheads at nightfall on 8 November, Algiers handed over at 8 p.m."),
      front: { vichy: T.VICHY_N8, allies: T.ALLIES_N8 },
      moves: [
        { force: "allies", formation: "The Western Task Force's Southern Attack Group to Safi", path: [[-9.75, 32.25], [-9.5, 32.28], [-9.3, 32.3]] },
        { force: "allies", formation: "The Center Attack Group ashore at Fedala", path: [[-7.55, 33.9], [-7.45, 33.8], [-7.38, 33.73]] },
        { force: "allies", formation: "The Northern Attack Group to Mehdia", path: [[-6.95, 34.4], [-6.8, 34.32], [-6.68, 34.27]] },
        { force: "allies", formation: "The Center Task Force (II Corps) to Arzew and Les Andalouses", path: [[-0.6, 36.2], [-0.4, 36.0], [-0.3, 35.88]] },
        { force: "allies", formation: "The Eastern Assault Force on the beaches round Algiers", path: [[3.0, 37.1], [2.9, 36.9], [2.85, 36.78]] },
      ],
      battles: [
        { name: "Safi", at: [-9.24, 32.3], date: "1942-11-08", text: "The barracks area between the port and the new town, the last centre of resistance, is surrendered at about 3.30 p.m.", source: `${HOWE}, p. 108` },
        { name: "Naval battle off Casablanca", at: [-7.6, 33.68], date: "1942-11-08", text: "A few minutes before 7 a.m. French submarines leave port and the Jean Bart's 15-inch guns and the El Hank battery open fire on the American covering group, whose cruisers escape scores of straddling salvos.", source: `${HOWE}, pp. 133–134` },
        { name: "Mehdia and Port-Lyautey", at: [-6.62, 34.27], date: "1942-11-08", to: "1942-11-10", text: "Three days' fighting for the Kasba at the mouth of the Sebou and for the airfield, reached late on the morning of 10 November.", source: `${HOWE}, pp. 147–165 and map IV` },
        { name: "Oran harbour", at: [-0.65, 35.72], date: "1942-11-08", text: "HMS Walney and Hartland try to force their way into the harbour before dawn; under point-blank fire both are wrecked there.", source: `${HOWE}, pp. 194, 200–204` },
        { name: "The Algiers rising", at: [3.05, 36.77], date: "1942-11-08", kind: "sabotage", text: "From half an hour after midnight the French Resistance seize the police headquarters, the telephone and the radio in Algiers and hold the city until 7 a.m.; the Allied troops are slow to come, and the rising is put down.", source: `${HOWE}, p. 249` },
        { name: "Algiers hands over", at: [3.06, 36.75], date: "1942-11-08", kind: "surrender", text: "At 6.40 p.m. Generals Ryder and Juin agree to stop the fighting at once; the city passes to the Americans at 8 p.m.", source: `${HOWE}, pp. 251–252` },
        { name: "The Leedstown", at: [3.35, 36.85], date: "1942-11-09", kind: "air", text: "German aircraft hit the transport Leedstown off Algiers on the night of the landings; two attacks next afternoon force her to be abandoned.", source: `${HOWE}, p. 249` },
      ],
    },
    {
      date: "1942-11-10",
      source: DRAWN("The beachheads on 10 November: Oran surrendered at noon; Port-Lyautey's airfield taken; the Americans at Casablanca's edge"),
      front: { vichy: T.VICHY_N10, allies: T.ALLIES_N10 },
      moves: [
        { force: "allies", formation: "The 3rd Division from Fedala on Casablanca", path: [[-7.38, 33.7], [-7.45, 33.63], [-7.52, 33.58]] },
        { force: "allies", formation: "Combat Command B and the 1st and 16th Infantry close on Oran", path: [[-0.53, 35.54], [-0.6, 35.63], [-0.63, 35.68]] },
      ],
      battles: [
        { name: "Oran", at: [-0.63, 35.7], date: "1942-11-10", kind: "surrender", text: "With the city enveloped since daybreak, the French agree terms for a provisional armistice; a cease-fire order is issued at 12.15 p.m.", source: `${HOWE}, pp. 222–224` },
      ],
    },
    {
      date: "1942-11-11",
      source: DRAWN("The beachheads on 11 November, Casablanca included, after the cease-fire in Morocco"),
      front: { vichy: T.VICHY_N11, allies: T.ALLIES_N11 },
      moves: [],
      battles: [
        { name: "Casablanca", at: [-7.6, 33.6], date: "1942-11-11", kind: "surrender", text: "With Darlan's order to stop the fighting relayed to him, General Noguès has Casablanca cease resistance early on 11 November, as the American assault is about to begin; he meets the American commanders at Fedala at 2 p.m.", source: `${HOWE}, pp. 114, 171–172` },
        { name: "U-boats off Fedala", at: [-7.42, 33.78], date: "1942-11-11", to: "1942-11-12", text: "U-173 torpedoes the transport Joseph Hewes, a tanker and a destroyer on the evening of the 11th; at sunset on the 12th U-130 slips inside the anchorage and sinks the Hugh L. Scott, Edward Rutledge and Tasker H. Bliss.", source: `${HOWE}, pp. 175–176` },
      ],
    },
    {
      date: "1942-11-13",
      source: `All of French North Africa: by the agreement General Clark reached with Admiral Darlan on 13 November the French forces there began to work with the Allies (${HOWE}, pp. 262–266)`,
      front: { allies: T.FRENCH_NORTH_AFRICA },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "allies", unit: "Allied Force Headquarters", kind: "command_post", name: "General Eisenhower's advanced command post in the Rock of Gibraltar", label: "Eisenhower (Gibraltar)", at: [-5.35, 36.14], from: "1942-11-08", to: "1942-11-16", source: `${HOWE}, p. 84 (set up on 5–6 November), 137` },
    { force: "vichy", unit: "General Juin's headquarters", kind: "army_hq", name: "General Juin's headquarters, Fort l'Empereur, Algiers", label: "Juin (Algiers)", at: [3.04, 36.77], from: "1942-11-08", to: "1942-11-08", source: `${HOWE}, pp. 251–252` },
  ],
  bases: [
    { force: "vichy", kind: "port", name: "Casablanca, with the battleship Jean Bart", label: "Casablanca", at: [-7.61, 33.61], to: "1942-11-11", source: `${HOWE}, pp. 118, 133` },
    { force: "allies", kind: "airfield", name: "Tafaraoui airfield, Spitfires flown in from Gibraltar", label: "Tafaraoui", at: [-0.53, 35.54], from: "1942-11-08", source: `${HOWE}, p. 211` },
  ],
  partisans: [
    {
      force: "french-resistance",
      name: "The French Resistance in Algiers",
      region: [[2.98, 36.8], [3.08, 36.81], [3.12, 36.75], [3.06, 36.71], [2.99, 36.74]],
      from: "1942-11-08",
      to: "1942-11-08",
      source: `${HOWE}, p. 249 (the rising, from 0030 to 0700 on 8 November); the zone drawn by hand round the city: schematic`,
      actions: [],
    },
  ],
};

const scene: Scene = {
  id: "french-north-africa",
  kind: "operational",
  forces: recordById("french-north-africa")!.forces,
  sources: [
    { title: "Northwest Africa: Seizing the Initiative in the West", author: "George F. Howe", year: 1957, kind: "official", page: "pp. 84, 97–181 (Morocco), 192–252 (Oran and Algiers), 255–266, and maps II–V", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-NWA/index.html" },
    { title: "Operation Torch", kind: "web", url: "https://en.wikipedia.org/wiki/Operation_Torch" },
  ],
  summary:
    "Before dawn on 8 November 1942 three Allied task forces landed in French North Africa: Patton's Western Task Force, sailed from the United States, at Safi, Fedala and Mehdia in Morocco; the Center Task Force from Britain at Arzew and Les Andalouses either side of Oran; and the Eastern Task Force, British and American, round Algiers. In Algiers the French Resistance rose at midnight to hold the city for the landings. The Vichy French fought back hard for up to three days.",
  outcome:
    "Allied victory. Algiers was handed over on the evening of 8 November, Oran on the 10th, and Casablanca ceased resistance on the morning of the 11th after Darlan ordered the fighting stopped. On 13 November General Clark reached an agreement with Darlan by which the French in North Africa joined the Allies (Howe, pp. 171, 224, 252, 265).",
  aftermath:
    "German aircraft and troops were flown into Tunisia from 9 November (Howe, p. 255), and the race for Tunis was lost; the campaign there lasted until May 1943. Darlan was assassinated in Algiers on 24 December 1942 (Howe, p. 355).",
  civilians:
    "Fighting in and around Casablanca, Oran, Port-Lyautey and Safi and the naval bombardment of the ports struck the towns; the Allies lost 1,469 killed, wounded and missing in the three days (Howe, p. 173).",
  phases: [
    { date: "1942-11-08", title: "The landings", text: "From before dawn, the Western Task Force lands at Safi, Fedala and Mehdia; off Casablanca the Jean Bart and the French light forces fight the American fleet. The Center Task Force lands at Arzew and Les Andalouses; British destroyers trying to rush Oran harbour are lost. Round Algiers the Eastern Task Force comes ashore while the Resistance holds the city until 7 a.m.; at 8 p.m. General Juin hands Algiers over (Howe, pp. 108, 133, 194, 249–252). Eisenhower commands from a command post in the Rock of Gibraltar." },
    { date: "1942-11-10", title: "Oran", text: "Oran, encircled since daybreak, agrees a cease-fire at 12.15 p.m.; at Port-Lyautey the Americans reach the airfield, and in the south the 3rd Division closes on Casablanca. That afternoon Darlan, in Allied hands in Algiers, orders the French in North Africa to stop the fighting (Howe, pp. 165, 171, 222–224, 262)." },
    { date: "1942-11-11", title: "Casablanca", text: "Noguès's order to cease fire reaches Casablanca just as the American assault is about to go in, and resistance in Morocco ends; the armistice talks open at Fedala at 2 p.m. British troops land at Bougie, beyond this map's edge, the same day. That evening and the next, U-boats sink four transports off Fedala (Howe, pp. 114, 171–176, 278)." },
    { date: "1942-11-13", title: "Darlan's agreement", text: "After four days of talks General Clark, with Robert Murphy, reaches an agreement with Admiral Darlan: the French authorities and forces in North Africa will work with the Allies, and Eisenhower confirms it in Algiers the same day (Howe, pp. 262–266)." },
  ],
  data,
};

export default scene;
