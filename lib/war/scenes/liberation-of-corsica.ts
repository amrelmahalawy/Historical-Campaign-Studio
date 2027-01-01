/*
  The liberation of Corsica, 8 September – 4 October 1943 (spec §11,
  "Operational"; plan Task 8i2).

  The official histories I could read give the campaign in outline only:
  Blumenson, Salerno to Cassino (CMH 1969), pp. 152–153; Garland and Smyth,
  Sicily and the Surrender of Italy (CMH 1965), pp. 535, 543; Craven and Cate,
  The Army Air Forces in World War II, vol. II, p. 543. The dated detail is
  from Wikipedia's "Italian occupation of Corsica" (its section on Operation
  Vésuve). None of them maps the ground each side held from day to day, so no
  ground is shaded until 4 October, when the last Germans had left and the
  whole island was Allied (Blumenson, p. 153). The German withdrawal ran up
  the east coast to Bastia, where the moves are drawn; they are schematic.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { CORSICA_LAND } from "./geo/liberation-of-corsica";

const BL = "Blumenson, Salerno to Cassino (CMH 1969)";
const GS = "Garland and Smyth, Sicily and the Surrender of Italy (CMH 1965)";
const CC = "Craven and Cate, The Army Air Forces in World War II, vol. II (1949)";
const WP = "Wikipedia, 'Italian occupation of Corsica' (Opération Vésuve)";

// The whole island, at sea all round (the fill is clipped to the land).
const ISLAND: LonLat[] = [[8.45, 41.35], [9.0, 41.33], [9.65, 41.35], [9.65, 42.2], [9.65, 43.08], [9.35, 43.08], [8.45, 43.08], [8.45, 42.3]];

const data: OperationalData = {
  bbox: { lon0: 8.4, lon1: 9.7, lat0: 41.3, lat1: 43.1 },
  land: CORSICA_LAND,
  rivers: [],
  labels: [
    { text: "Tyrrhenian Sea", at: [9.6, 41.8], kind: "sea" },
    { text: "Mediterranean", at: [8.66, 42.78], kind: "sea" },
    { text: "Cap Corse", at: [9.42, 42.95], kind: "region" },
  ],
  cities: [
    { name: "Ajaccio", at: [8.74, 41.92] },
    { name: "Bastia", at: [9.45, 42.7] },
    { name: "Corte", at: [9.15, 42.31] },
    { name: "Bonifacio", at: [9.16, 41.39] },
    { name: "Porto-Vecchio", at: [9.28, 41.59] },
    { name: "Sartène", at: [8.97, 41.62] },
    { name: "Ghisonaccia", at: [9.4, 42.02] },
  ],
  phases: [
    {
      date: "1943-09-08",
      source: `${WP}; no ground shaded, as no source read maps it`,
      front: {},
      moves: [],
      battles: [
        { name: "Bastia harbour", at: [9.45, 42.7], date: "1943-09-08", to: "1943-09-09", text: "On the night of the armistice German marines seized Bastia harbour and damaged the Italian torpedo boat Ardito, killing about seventy of her crew; the next day Italian troops retook the port.", source: WP },
      ],
    },
    {
      date: "1943-09-11",
      source: `${BL}, pp. 152–153; no ground shaded`,
      front: {},
      moves: [
        { force: "germany", formation: "German 90th Panzer Grenadier Division from Sardinia, up the east coast", path: [[9.2, 41.33], [9.25, 41.6], [9.4, 42.0], [9.43, 42.4], [9.45, 42.62]] },
        { force: "allies", formation: "French troops ferried from Algiers to Ajaccio", path: [[8.45, 41.7], [8.62, 41.85], [8.73, 41.91]] },
      ],
      battles: [
        { name: "The French land", kind: "occupation", at: [8.74, 41.92], date: "1943-09-13", to: "1943-09-28", text: "A French submarine sailed from Algiers with 100 soldiers on 11 September; from the 13th French destroyers and cruisers, two Corsican schooners and later two Italian cruisers ferried men to Ajaccio night after night for two weeks.", source: `${BL}, p. 153; ${GS}, p. 543` },
        { name: "Ajaccio raided", kind: "air", at: [8.74, 41.92], date: "1943-09-24", text: "Ten Do 217s and a Ju 88 raided Ajaccio with a new glide bomb; French Spitfires flying from the island shot down five of them.", source: `${CC}, p. 543` },
        { name: "The evacuation route bombed", kind: "air", at: [9.5, 42.7], date: "1943-09-21", to: "1943-09-25", text: "Allied bombers struck Bastia, Leghorn and Pisa and the shipping between Corsica and Elba to cut the German evacuation route; Beaufighters and Marauders shot down nineteen Ju 88 transports on the 24th.", source: `${CC}, p. 543` },
        { name: "Sartène and Porto-Vecchio", kind: "occupation", at: [9.28, 41.59], date: "1943-09-22", to: "1943-09-23", text: "Sartène was freed on 22 September; on the 23rd French advance troops and Corsican fighters reached Porto-Vecchio.", source: WP },
      ],
    },
    {
      date: "1943-09-30",
      source: `${WP}; no ground shaded`,
      front: {},
      moves: [{ force: "allies", formation: "Moroccan goumiers and the Italian Friuli Division on the passes above Bastia", path: [[9.15, 42.45], [9.25, 42.6], [9.37, 42.71]] }],
      battles: [
        { name: "The passes above Bastia", at: [9.4, 42.72], date: "1943-09-30", to: "1943-10-03", text: "The Italian Friuli Division and Moroccan troops took the San Stefano pass on 30 September and the Teghime pass on 3 October. They pressed the German rearguard but could not stop the withdrawal.", source: WP },
      ],
    },
    {
      date: "1943-10-04",
      source: `${BL}, p. 153 (the German movement to the mainland completed on 4 October)`,
      front: { allies: [ISLAND] },
      moves: [],
      battles: [
        { name: "Bastia", kind: "occupation", at: [9.45, 42.7], date: "1943-10-04", text: "The last Germans left by way of Bastia. Neither the French troops nor the Corsican fighters could halt the movement to the mainland, which was complete on 4 October.", source: `${BL}, p. 153` },
      ],
    },
  ],
  hqs: [],
  bases: [],
  partisans: [
    {
      force: "french-resistance",
      name: "Corsican patriots (Front National)",
      from: "1943-09-08",
      to: "1943-10-04",
      source: `${BL}, p. 152; ${CC}, p. 543`,
      actions: [
        { date: "1943-09-11", to: "1943-10-03", at: [9.42, 42.25], kind: "ambush", name: "The east-coast road harassed", text: "Corsican patriots, armed with submachine guns dropped from Allied aircraft and helped by a small Allied party, harassed the Germans withdrawing up the island; the places and days are not given.", source: `${BL}, p. 152` },
      ],
    },
  ],
};

const scene: Scene = {
  id: "liberation-of-corsica",
  kind: "operational",
  forces: recordById("liberation-of-corsica")!.forces,
  sources: [
    {
      title: "Salerno to Cassino (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Martin Blumenson",
      year: 1969,
      kind: "official",
      page: "pp. 152–153; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Salerno/",
    },
    {
      title: "Sicily and the Surrender of Italy (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Albert N. Garland and Howard McGaw Smyth",
      year: 1965,
      kind: "official",
      page: "pp. 535, 543; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Sicily/",
    },
    {
      title: "The Army Air Forces in World War II, vol. II: Europe, Torch to Pointblank",
      author: "Wesley Frank Craven and James Lea Cate (eds.)",
      year: 1949,
      kind: "official",
      page: "p. 543; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/AAF/II/AAF-II-15.html",
    },
    { title: "Italian occupation of Corsica", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Italian_occupation_of_Corsica" },
  ],
  summary:
    "When Italy's armistice was announced on 8 September 1943, the Italian divisions on Corsica turned on the Germans, and the Corsican resistance rose. The Germans decided to give the island up and to bring their troops from Sardinia through it to the mainland: the 90th Panzer Grenadier Division crossed from Sardinia from 11 September and made its way up the east coast to Bastia. The Free French sent troops from Algiers, landed at Ajaccio from 13 September, and with the Italians and the Corsican fighters pressed the Germans back on Bastia, through which the last of them left by 4 October.",
  outcome:
    "Allied victory: the island was freed, but the Germans got away: by Craven and Cate's count some 25,000 men and 600 tons of supplies (p. 543); Wikipedia gives 6,240 men by sea and 21,107 by air, with 55 transport aircraft lost.",
  aftermath:
    "Eisenhower placed Corsica under French military authorities (Blumenson, p. 153). Its airfields, with a fuel line from Bastia to the fields around Ghisonaccia, brought Allied bombers within reach of northern Italy and southern France (p. 153; Craven and Cate, vol. II, p. 561).",
  civilians:
    "The sources read give no figures for Corsican civilians. Wikipedia gives the Resistance's losses as 170 killed and about 300 wounded, the Free French 75 killed and 239 wounded, and the Italians 637 killed and 557 wounded.",
  phases: [
    { date: "1943-09-08", title: "The armistice", text: "The Italian garrison turns on the Germans; Italian troops retake Bastia harbour on 9 September." },
    { date: "1943-09-11", title: "The landings", text: "The German division from Sardinia crosses to Bonifacio and moves north. The French land at Ajaccio from the 13th and, with the Corsican fighters, free Sartène and reach Porto-Vecchio." },
    { date: "1943-09-30", title: "The passes", text: "Italian and Moroccan troops take the passes above Bastia, as the Germans leave through the port and by air." },
    { date: "1943-10-04", title: "Liberation", text: "The last Germans are gone; Corsica is free." },
  ],
  data,
};

export default scene;
