import { recordById } from "../catalogue";
import type { Scene, TacticalData } from "../types";
import { FEATURES } from "./features/kursk-1943";

const data: TacticalData = {
  id: "kursk",
  name: "Kursk",
  operation: "Battle of Prokhorovka",
  sides: ["soviet-union", "axis"],
  date: { day: 12, month: "July", year: 1943, hour: 5, minute: 45 },
  terrain: "steppe",
  bbox: { lon0: 35.95, lon1: 37.1, lat0: 50.56, lat1: 51.28 },
  land: [],
  rivers: [
    [
      [37.05, 51.14],
      [36.85, 51.11],
      [36.7, 51.085],
      [36.6, 51.1],
      [36.48, 51.16],
      [36.32, 51.21],
      [36.15, 51.19],
      [35.9, 51.1],
    ],
    [
      [36.74, 51.02],
      [36.7, 50.88],
      [36.64, 50.74],
      [36.59, 50.6],
      [36.66, 50.45],
    ],
    [
      [36.53, 50.98],
      [36.56, 50.86],
      [36.6, 50.74],
      [36.62, 50.66],
    ],
    [
      [36.22, 51.0],
      [36.12, 50.85],
      [36.02, 50.7],
    ],
  ],
  roads: [
    ["belgorod", "bykovka", "yakovlevo", "pokrovka", "kochetovka", "oboyan"],
    ["yakovlevo", "teterevino", "hill252", "prokhorovka"],
    ["belgorod", "teterevino"],
  ],
  rail: [
    [
      [36.59, 50.6],
      [36.62, 50.75],
      [36.66, 50.9],
      [36.733, 51.035],
      [36.8, 51.25],
    ],
  ],
  woods: [
    [[36.5, 51.06], 0.05, 0.02],
    [[36.82, 50.96], 0.04, 0.02],
    [[36.3, 50.92], 0.06, 0.025],
    [[36.65, 50.7], 0.04, 0.018],
    [[36.9, 51.2], 0.05, 0.02],
  ],
  marsh: [[[36.66, 51.09], 0.05, 0.012]],
  labels: [
    { text: "Psel", at: [36.42, 51.2], kind: "region" },
    { text: "Northern Donets", at: [36.75, 50.76], kind: "region" },
    { text: "Prokhorovka field", at: [36.7, 50.98], kind: "region" },
  ],
  towns: [
    {
      id: "belgorod",
      name: "Belgorod",
      at: [36.587, 50.595],
      objective: true,
      held: "axis",
    },
    {
      id: "bykovka",
      name: "Bykovka",
      at: [36.43, 50.75],
      objective: true,
      held: "axis",
    },
    {
      id: "yakovlevo",
      name: "Yakovlevo",
      at: [36.44, 50.86],
      objective: true,
      held: "soviet-union",
    },
    {
      id: "pokrovka",
      name: "Pokrovka",
      at: [36.45, 50.97],
      objective: true,
      held: "soviet-union",
    },
    {
      id: "teterevino",
      name: "Teterevino",
      at: [36.6, 50.95],
      objective: true,
      held: "soviet-union",
    },
    {
      id: "hill252",
      name: "Hill 252.2",
      at: [36.68, 51.01],
      objective: true,
      held: "soviet-union",
    },
    {
      id: "prokhorovka",
      name: "Prokhorovka",
      at: [36.733, 51.035],
      objective: true,
      held: "soviet-union",
    },
    {
      id: "kochetovka",
      name: "Kochetovka",
      at: [36.37, 51.1],
      objective: true,
      held: "soviet-union",
    },
    { id: "oboyan", name: "Oboyan", at: [36.317, 51.212] },
    { id: "korocha", name: "Korocha", at: [37.0, 50.82] },
  ],
  factionPins: [
    [36.93, 50.97],
    [36.2, 50.66],
    [36.12, 51.24],
    [36.95, 50.72],
    [36.1, 50.9],
    [36.85, 51.2],
  ],
  entry: {
    "soviet-union": {
      points: [
        [36.35, 51.3],
        [36.7, 51.29],
        [36.95, 51.25],
      ],
    },
    axis: {
      points: [
        [36.45, 50.54],
        [36.62, 50.54],
        [36.85, 50.58],
      ],
    },
  },
  armour: {
    "soviet-union": [
      { model: "t34", unit: "5th Guards Tank Army" },
      { model: "t34", unit: "29th Tank Corps" },
      { model: "t34", unit: "18th Tank Corps" },
      { model: "kv1", unit: "1st Tank Army" },
      {
        model: "su152",
        unit: "1529th Heavy Self-Propelled Artillery Regiment",
      },
      { model: "t70", unit: "2nd Guards Tank Corps" },
    ],
    axis: [
      { model: "tiger", unit: "schwere Panzer-Abteilung 503" },
      { model: "panther", unit: "Panzer-Brigade 10" },
      { model: "panzer4", unit: "Panzergrenadier-Division Großdeutschland" },
      { model: "panzer4", unit: "11. Panzer-Division" },
      { model: "stug3", unit: "Sturmgeschütz-Abteilung 911" },
    ],
  },
  infantry: {
    "soviet-union": [
      { kind: "inf", short: "6 Gds", unit: "6th Guards Army" },
      { kind: "inf", short: "7 Gds", unit: "7th Guards Army" },
      { kind: "inf", short: "5 Gds", unit: "5th Guards Army" },
      { kind: "inf", short: "95 GRD", unit: "95th Guards Rifle Division" },
      { kind: "inf", short: "52 GRD", unit: "52nd Guards Rifle Division" },
      { kind: "abn", short: "9 GAD", unit: "9th Guards Airborne Division" },
    ],
    axis: [
      { kind: "inf", short: "167 ID", unit: "167. Infanterie-Division" },
      { kind: "inf", short: "168 ID", unit: "168. Infanterie-Division" },
      { kind: "inf", short: "106 ID", unit: "106. Infanterie-Division" },
      { kind: "inf", short: "320 ID", unit: "320. Infanterie-Division" },
      { kind: "inf", short: "GD", unit: "Grenadier-Regiment Großdeutschland" },
    ],
  },
  air: {
    by: { "soviet-union": ["il2", "yak9"], axis: ["ju87", "fw190"] },
    units: { fw190: "Schlachtgeschwader 1, Luftwaffe" },
  },
  artillery: {
    "soviet-union": [
      {
        model: "katyusha",
        unit: "Guards Mortar Regiment (BM-13 Katyusha)",
        at: [36.82, 51.15],
      },
      {
        model: "ml20",
        unit: "ML-20 152 mm gun-howitzers, 5th Guards Army",
        at: [36.42, 51.16],
      },
    ],
    axis: [
      { model: "nebelwerfer", unit: "Werfer-Regiment 55", at: [36.52, 50.66] },
      { model: "sfh18", unit: "Artillerie-Regiment 119", at: [36.73, 50.68] },
    ],
  },
  start: [
    {
      force: "soviet-union",
      at: "prokhorovka",
      armour: { model: "t34", unit: "5th Guards Tank Army" },
    },
    {
      force: "soviet-union",
      at: "hill252",
      armour: { model: "t34", unit: "29th Tank Corps" },
    },
    {
      force: "soviet-union",
      at: "kochetovka",
      armour: { model: "kv1", unit: "1st Tank Army" },
    },
    {
      force: "soviet-union",
      at: "yakovlevo",
      infantry: {
        kind: "inf",
        short: "52 GRD",
        unit: "52nd Guards Rifle Division",
      },
    },
    {
      force: "soviet-union",
      at: "pokrovka",
      infantry: { kind: "inf", short: "6 Gds", unit: "6th Guards Army" },
    },
    {
      force: "soviet-union",
      at: "teterevino",
      infantry: {
        kind: "abn",
        short: "9 GAD",
        unit: "9th Guards Airborne Division",
      },
    },
    {
      force: "axis",
      at: "belgorod",
      armour: { model: "tiger", unit: "schwere Panzer-Abteilung 503" },
    },
    {
      force: "axis",
      at: "bykovka",
      armour: { model: "panther", unit: "Panzer-Brigade 10" },
    },
    {
      force: "axis",
      at: "bykovka",
      armour: {
        model: "panzer4",
        unit: "Panzergrenadier-Division Großdeutschland",
      },
    },
    {
      force: "axis",
      at: "belgorod",
      infantry: {
        kind: "inf",
        short: "167 ID",
        unit: "167. Infanterie-Division",
      },
    },
    {
      force: "axis",
      at: "bykovka",
      infantry: {
        kind: "inf",
        short: "GD",
        unit: "Grenadier-Regiment Großdeutschland",
      },
    },
  ],
  trains: [
    {
      force: "soviet-union",
      rail: 0,
      span: [0.62, 1],
      name: "Supply train",
      unit: "Voronezh Front railway troops",
      nation: "su",
    },
    {
      force: "axis",
      rail: 0,
      span: [0, 0.28],
      name: "Supply train",
      unit: "Deutsche Reichsbahn, for the 4th Panzer Army",
      nation: "de",
    },
  ],
  supply: {
    "soviet-union": {
      model: "studebaker",
      unit: "Lend-Lease Studebakers, Voronezh Front",
      depot: "prokhorovka-transshipment-base",
    },
    axis: {
      model: "opelblitz",
      unit: "Supply column, II SS Panzer Corps",
      depot: "bessonovka-luftwaffe-supply",
    },
  },
  raids: [
    {
      force: "soviet-union",
      kind: "party",
      name: "Partisan detachment",
      short: "PART",
      path: [
        [36.05, 50.62],
        [36.3, 50.63],
        [36.5, 50.65],
        [36.6, 50.66],
      ],
      start: "Partisans slip out of the woods west of Belgorod",
      done: "Partisans blow the railway line near {town}",
    },
  ],
  features: FEATURES,
  opening: "German armour rolls north from Belgorod toward Prokhorovka",
};

const scene: Scene = {
  id: "kursk-1943",
  kind: "tactical",
  forces: recordById("kursk-1943")!.forces,
  sources: [
    {
      title: "The Battle of Kursk",
      author: "David M. Glantz and Jonathan M. House",
      year: 1999,
      kind: "published",
    },
    {
      title: "Stalingrad to Berlin: The German Defeat in the East",
      author: "Earl F. Ziemke",
      year: 1968,
      page: "ch. VII and map 13, 'Operation ZITADELLE and the Withdrawal to the HAGEN Position, 5 July-18 August 1943' (p. 134)",
      kind: "official",
      url: "https://history.army.mil/html/books/030/30-5-1/index.html",
    },
    {
      title: "When Titans Clashed: How the Red Army Stopped Hitler",
      author: "David M. Glantz and Jonathan M. House",
      year: 1995,
      kind: "published",
    },
  ],
  summary:
    "Operation Citadel, Germany's last strategic offensive in the east, struck the Kursk salient from north and south on 5 July 1943. The scene plays the Battle of Prokhorovka on 12 July, the great tank clash on the southern face, where the Soviet 5th Guards Tank Army met the II SS Panzer Corps.",
  outcome:
    "Soviet victory. Citadel was called off within days of Prokhorovka, and the Soviet counteroffensives took Orel and Belgorod on 5 August and Kharkov on 23 August 1943. From then on the Red Army held the initiative on the Eastern Front.",
  aftermath:
    "The Red Army drove on to the Dnieper in the autumn of 1943. The battle is part of the Eastern Front record, whose map follows the whole war in the east.",
  civilians:
    "The villages of the salient had been fortified by the Red Army with the labour of local civilians in the spring of 1943, and many were evacuated from the battle zone; Belgorod and Kharkov had changed hands several times and were heavily damaged (Glantz and House, The Battle of Kursk).",
  phases: [
    {
      date: "1943-07-05",
      title: "Citadel begins",
      text: "The German 9th Army attacks the northern face of the salient toward Ponyri, the 4th Panzer Army and Army Detachment Kempf the southern face from Belgorod.",
    },
    {
      date: "1943-07-12",
      title: "Prokhorovka",
      text: "The Soviet 5th Guards Tank Army meets the II SS Panzer Corps west of Prokhorovka; the same day the Western and Bryansk Fronts open Operation Kutuzov against the Orel salient.",
    },
    {
      date: "1943-07-13",
      title: "Citadel called off",
      text: "Hitler tells his commanders that Citadel will stop; forces are pulled away to Italy and the Orel salient.",
    },
    {
      date: "1943-08-05",
      title: "Orel and Belgorod",
      text: "Operation Rumyantsev, opened on 3 August, takes Belgorod as Orel falls to Operation Kutuzov.",
    },
    {
      date: "1943-08-23",
      title: "Kharkov",
      text: "Kharkov is liberated for the last time; the battle of Kursk is over.",
    },
  ],
  data,
};

export default scene;
