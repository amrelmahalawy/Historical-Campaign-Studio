/*
  The Adriatic, April 1939 – May 1945 (spec §11, "Naval"; plan Task 8h):
  the sea between Italy and the Balkans, from the Italian landing in
  Albania to the Allied ports of the Italian campaign. Its anchors are
  Playfair's Mediterranean and Middle East, volume I (1954), for the Italian
  sea route to Albania in the Greek war, the Fleet Air Arm's attack on
  Taranto and the raids into the Strait of Otranto; and the US Army's
  histories of Sicily and Italy for the Allied ports from September 1943.

  Left out, for want of an official source in hand: the war of the Yugoslav
  Partisans and their navy among the Dalmatian islands, the Allied light
  forces working from Vis, and the German air raid on Bari of 2 December
  1943. Routes and paths are drawn by hand between the places named:
  approximate, some 10–20 km.
*/
import { recordById } from "../catalogue";
import type { NavalData, Scene } from "../types";
import { ADRIATIC_LAND } from "./geo/adriatic";

const P1 = "Playfair, The Mediterranean and Middle East, vol. I (HMSO 1954)";
const GS = "Garland and Smyth, Sicily and the Surrender of Italy (US Army, 1965)";
const BL = "Blumenson, Salerno to Cassino (US Army, 1969)";
const FI = "Fisher, Cassino to the Alps (US Army, 1977)";

const data: NavalData = {
  bbox: { lon0: 12, lon1: 20.5, lat0: 39.5, lat1: 46 },
  land: ADRIATIC_LAND,
  labels: [
    { text: "Adriatic Sea", at: [16.0, 42.8], kind: "sea" },
    { text: "Strait of Otranto", at: [18.75, 40.15], kind: "sea" },
    { text: "Gulf of Taranto", at: [17.2, 39.75], kind: "sea" },
    { text: "ITALY", at: [13.3, 42.3], kind: "country" },
    { text: "ALBANIA", at: [20.0, 41.0], kind: "country" },
    { text: "YUGOSLAVIA", at: [17.5, 44.6], kind: "country" },
  ],
  cities: [
    { name: "Rome", at: [12.5, 41.9], capital: true },
    { name: "Tirana", at: [19.82, 41.33], capital: true },
    { name: "Taranto", at: [17.24, 40.47] },
    { name: "Brindisi", at: [17.94, 40.64] },
    { name: "Bari", at: [16.87, 41.13] },
    { name: "Ancona", at: [13.52, 43.62] },
    { name: "Pescara", at: [14.21, 42.46] },
    { name: "Trieste", at: [13.77, 45.65] },
    { name: "Durazzo", at: [19.45, 41.32] },
    { name: "Valona", at: [19.49, 40.47] },
    { name: "Split", at: [16.44, 43.51] },
    { name: "Zara", at: [15.23, 44.12] },
  ],
  phases: [
    { date: "1939-04-07", title: "Albania" },
    { date: "1940-11-11", title: "Taranto and the Strait of Otranto" },
    { date: "1940-12-19", title: "Valona" },
    { date: "1943-09-09", title: "Taranto and Brindisi" },
    { date: "1944-07-18", title: "Ancona" },
    { date: "1945-05-02", title: "Trieste" },
  ],
  ports: [
    { force: "axis", kind: "port", name: "Durazzo, where the Italian troops landed", label: "Durazzo", at: [19.45, 41.32], from: "1939-04-07", to: "1943-09-08", source: `${P1}, p. 24; drawn to the Italian armistice (${BL}, p. 54): the Germans held it after that, which is not traced here` },
    { force: "axis", kind: "port", name: "Valona, the principal sea-head for the Italian forces fighting the Greeks", label: "Valona", at: [19.49, 40.47], from: "1939-04-07", to: "1943-09-08", source: `${P1}, pp. 24, 234 (its capacity), 310; drawn to the Italian armistice (${BL}, p. 54): the Germans held it after that, which is not traced here` },
    { force: "axis", kind: "naval_base", name: "Taranto, the Italian battlefleet's base", label: "Taranto", at: [17.24, 40.47], from: "1939-04-07", to: "1943-09-08", source: `${P1}, pp. 234–238 and map 14` },
    { force: "allies", kind: "naval_base", name: "Taranto, entered by the British 1st Airborne Division", label: "Taranto", at: [17.24, 40.47], from: "1943-09-09", source: `${BL}, p. 95 (no Germans in the city, and the port in excellent condition)` },
    { force: "allies", kind: "port", name: "Brindisi, opened to the Allies by the Italian government", label: "Brindisi", at: [17.94, 40.64], from: "1943-09-10", source: `${BL}, p. 41; ${GS}, pp. 532, 541 (the King and the government there from 10 September)` },
    { force: "allies", kind: "port", name: "Bari, the Eighth Army's port on the Adriatic", label: "Bari", at: [16.87, 41.13], from: "1944-05-15", source: `${FI}, pp. 79 (a large concentration of Allied ships there on 15 May 1944) and 267` },
    { force: "allies", kind: "port", name: "Ancona, the Eighth Army's port for the Gothic Line", label: "Ancona", at: [13.52, 43.62], from: "1944-07-18", source: `${FI}, pp. 229, 261, 278` },
    { force: "allies", kind: "port", name: "Trieste, entered by the New Zealanders", label: "Trieste", at: [13.77, 45.65], from: "1945-05-02", source: `${FI}, p. 512` },
  ],
  airCover: [],
  convoys: [
    {
      name: "Italian convoy in the Strait of Otranto",
      force: "axis",
      route: [[19.15, 40.5], [18.65, 40.55], [18.1, 40.62]],
      date: "1940-11-12",
      to: "1940-11-12",
      at: [18.65, 40.55],
      escorts: ["Two Italian escort vessels"],
      ships: 4,
      lost: 4,
      text: "Four merchant ships with two escorts, steaming in line ahead towards Brindisi on the Albanian supply route, are caught by the British cruisers soon after 1 a.m.; all four (16,938 tons) are sunk, and the escorts escape. The convoy's track is drawn approximately.",
      source: `${P1}, p. 238`,
    },
  ],
  groups: [
    { force: "axis", name: "The Italian landing force for Albania", kind: "battle", path: [[17.94, 40.64], [18.8, 41.0], [19.42, 41.3]], date: "1939-04-07", at: [19.42, 41.3], text: "On Good Friday Italian troops disembark at Durazzo and other Albanian ports, meeting practically no opposition; by Easter Sunday they hold Tirana. Their course from Brindisi is drawn approximately.", source: `${P1}, p. 24` },
    { force: "allies", name: "HMS Illustrious's Swordfish", kind: "carrier", path: [[18.6, 39.5], [17.8, 39.9], [17.24, 40.45]], date: "1940-11-11", to: "1940-11-12", at: [17.24, 40.47], text: "Flown off from 170 miles south-east of Taranto, two waves of Swordfish (twelve and eight aircraft) attack the Italian battlefleet at anchor with torpedoes by the light of flares; the Cavour, Littorio and Duilio are hit, for the loss of two aircraft.", source: `${P1}, pp. 235–238 and map 14` },
    { force: "allies", name: "Force X (the Vice-Admiral, Light Forces)", kind: "battle", path: [[19.2, 39.5], [18.95, 40.2], [18.75, 40.65], [18.6, 40.5], [18.75, 39.9], [19.1, 39.5]], date: "1940-11-11", to: "1940-11-12", at: [18.75, 40.6], text: "The cruisers Orion, Sydney and Ajax and the destroyers Nubian and Mohawk steam up the middle of the Strait of Otranto, cross the Brindisi–Valona line and turn south at about 1 a.m., meeting an Italian convoy.", source: `${P1}, p. 238` },
    { force: "allies", name: "The Mediterranean Fleet's battleships off Valona", kind: "battle", path: [[19.6, 39.5], [19.3, 40.1], [19.25, 40.45], [19.35, 39.9], [19.7, 39.5]], date: "1940-12-18", to: "1940-12-19", at: [19.25, 40.45], text: "Warspite and Valiant fire 100 rounds of 15-inch shell at Valona in eight minutes after 1 a.m., mostly at the airfield, damaging twenty aircraft; the 7th Cruiser Squadron sweeps ahead to the Bari–Durazzo line.", source: `${P1}, p. 310` },
    { force: "allies", name: "The 1st Airborne Division to Taranto", kind: "battle", path: [[17.0, 39.5], [17.1, 40.1], [17.22, 40.45]], date: "1943-09-09", at: [17.22, 40.45], text: "3,600 troops of the British 1st Airborne Division sail in light cruisers and minelayers, behind minesweepers, and enter Taranto harbour on the day of the Salerno landings.", source: `${BL}, p. 95` },
  ],
  sinkings: [
    { date: "1940-11-11", at: [17.22, 40.46], name: "Conte di Cavour", force: "axis", text: "Torpedoed at her moorings in the outer harbour of Taranto; beached and abandoned, and though later raised she never went to sea again.", source: `${P1}, pp. 236–237` },
    { date: "1940-11-12", at: [18.6, 40.56], name: "Four Italian merchant ships (16,938 tons)", force: "axis", text: "Sunk by Force X in the Strait of Otranto.", source: `${P1}, p. 238` },
    { date: "1943-09-10", at: [17.2, 40.45], name: "HMS Abdiel", force: "allies", text: "The minelayer strikes a mine in Taranto harbour while waiting to be unloaded, with heavy loss of life.", source: `${BL}, p. 95; the date from Wikipedia, 'HMS Abdiel (M39)'` },
  ],
};

const scene: Scene = {
  id: "adriatic",
  kind: "naval",
  forces: recordById("adriatic")!.forces,
  sources: [
    { title: "The Mediterranean and Middle East, Volume I: The Early Successes against Italy (to May 1941)", author: "I. S. O. Playfair and others", year: 1954, kind: "official", page: "pp. 24, 234–238, 310 and map 14", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/index.html" },
    { title: "Sicily and the Surrender of Italy", author: "Albert N. Garland and Howard McGaw Smyth", year: 1965, kind: "official", page: "pp. 532, 541", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Sicily/index.html" },
    { title: "Salerno to Cassino", author: "Martin Blumenson", year: 1969, kind: "official", page: "pp. 41, 54, 95", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Salerno/index.html" },
    { title: "Cassino to the Alps", author: "Ernest F. Fisher, Jr.", year: 1977, kind: "official", page: "pp. 79, 229, 261, 267, 278, 512", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Cassino/index.html" },
    { title: "Adriatic campaign of World War II", kind: "web", url: "https://en.wikipedia.org/wiki/Adriatic_campaign_of_World_War_II" },
  ],
  summary:
    "The Adriatic was Italy's own sea: the route by which it invaded Albania in 1939 and supplied its army in the war against Greece, and the home of its battlefleet at Taranto. After the Italian armistice of September 1943 its southern ports became the Allies' bases for the Eighth Army's advance up the east coast of Italy.",
  outcome:
    "Allied control. The Fleet Air Arm's attack on Taranto put half the Italian battlefleet out of action in November 1940; after the armistice Taranto and Brindisi were opened to the Allies, Ancona was taken in July 1944, and the New Zealanders entered Trieste on 2 May 1945 (Playfair I, p. 238; Fisher, pp. 278, 512).",
  aftermath: "Trieste and the Istrian coast were disputed between Yugoslavia and the Allies after the war.",
  phases: [
    { date: "1939-04-07", title: "Albania", text: "On Good Friday, 7 April 1939, Italian troops land at Durazzo and other Albanian ports; there is practically no opposition, and by Easter Sunday they hold Tirana (Playfair I, p. 24)." },
    { date: "1940-11-11", title: "Taranto and the Strait of Otranto", text: "On the night of 11–12 November, Swordfish from HMS Illustrious torpedo three battleships at Taranto, while a British cruiser force raids the convoy route to Albania and sinks all four ships of an Italian convoy (Playfair I, pp. 235–238)." },
    { date: "1940-12-19", title: "Valona", text: "The Mediterranean Fleet's battleships bombard Valona, the main port for the Italian army fighting the Greeks, and damage twenty aircraft on its airfield (Playfair I, p. 310)." },
    { date: "1943-09-09", title: "Taranto and Brindisi", text: "Eisenhower announces Italy's surrender on 8 September. Next day British airborne troops land from the sea at Taranto, where there are no Germans; on the 10th the King and the government reach Brindisi, which becomes Italy's capital (Blumenson, pp. 54, 95; Garland and Smyth, p. 532)." },
    { date: "1944-07-18", title: "Ancona", text: "The 2 Polish Corps envelops Ancona and its Carpathian Lancers enter the city on 18 July, giving the Eighth Army its port on the Adriatic for the Gothic Line offensive (Fisher, pp. 229, 278)." },
    { date: "1945-05-02", title: "Trieste", text: "The New Zealanders enter Trieste in the afternoon of 2 May to accept the surrender of a German garrison that had refused to capitulate to the Yugoslav Partisans (Fisher, p. 512)." },
  ],
  data,
};

export default scene;
