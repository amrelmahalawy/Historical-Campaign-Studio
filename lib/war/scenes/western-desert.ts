import { recordById } from "../catalogue";
import type { Scene, TacticalData } from "../types";
import { FEATURES } from "./features/western-desert";

const data: TacticalData = {
  id: "alamein",
  name: "El Alamein",
  operation: "Operation Lightfoot",
  sides: ["allies", "axis"],
  date: { day: 23, month: "October", year: 1942, hour: 21, minute: 40 },
  terrain: "desert",
  weather: "dust",
  bbox: { lon0: 28.45, lon1: 29.28, lat0: 30.33, lat1: 31.0 },
  land: [
    [
      [26.5, 29.0],
      [26.5, 31.3],
      [27.25, 31.36],
      [27.93, 31.08],
      [28.45, 31.03],
      [28.63, 30.97],
      [28.8, 30.915],
      [28.955, 30.845],
      [29.1, 30.83],
      [29.3, 30.86],
      [29.55, 30.95],
      [29.9, 31.12],
      [30.1, 31.25],
      [31.5, 31.4],
      [31.5, 29.0],
    ],
  ],
  rivers: [],
  roads: [
    ["daba", "sidi", "eisa", "alamein", "east"],
    ["alamein", "ruweisat", "munassib", "himeimat"],
    ["alamein", "halfa"],
  ],
  rail: [
    [
      [28.3, 31.02],
      [28.63, 30.955],
      [28.8, 30.9],
      [28.955, 30.83],
      [29.1, 30.815],
      [29.4, 30.84],
      [29.6, 30.9],
    ],
  ],
  woods: [],
  marsh: [],
  depressions: [
    [
      [27.9, 30.4],
      [28.3, 30.42],
      [28.55, 30.36],
      [28.75, 30.3],
      [29.0, 30.24],
      [29.2, 30.1],
      [29.3, 29.9],
      [27.9, 29.9],
    ],
  ],
  minefields: [
    [
      [28.83, 30.9],
      [28.82, 30.8],
      [28.85, 30.7],
      [28.86, 30.58],
      [28.8, 30.47],
      [28.74, 30.4],
    ],
    [
      [28.76, 30.9],
      [28.75, 30.8],
      [28.78, 30.7],
      [28.79, 30.58],
      [28.73, 30.47],
      [28.66, 30.41],
    ],
  ],
  ridges: [
    [
      [28.86, 30.73],
      [28.95, 30.725],
      [29.06, 30.72],
    ],
    [
      [28.78, 30.8],
      [28.84, 30.79],
      [28.9, 30.785],
    ],
    [
      [29.05, 30.665],
      [29.15, 30.67],
      [29.22, 30.66],
    ],
  ],
  labels: [
    { text: "Mediterranean Sea", at: [28.62, 31.02], kind: "sea" },
    { text: "Qattara Depression", at: [28.42, 30.36], kind: "region" },
    { text: "Devil's Gardens", at: [28.71, 30.62], kind: "region" },
  ],
  towns: [
    { id: "daba", name: "El Daba", at: [28.45, 31.02] },
    {
      id: "sidi",
      name: "Sidi Abd el Rahman",
      at: [28.63, 30.955],
      objective: true,
      held: "axis",
    },
    {
      id: "eisa",
      name: "Tel el Eisa",
      at: [28.8, 30.89],
      objective: true,
      held: "axis",
    },
    {
      id: "kidney",
      name: "Kidney Ridge",
      at: [28.83, 30.835],
      objective: true,
      held: "axis",
    },
    {
      id: "miteiriya",
      name: "Miteiriya Ridge",
      at: [28.86, 30.78],
      objective: true,
      held: "axis",
    },
    {
      id: "alamein",
      name: "El Alamein",
      at: [28.955, 30.83],
      objective: true,
      held: "allies",
    },
    {
      id: "ruweisat",
      name: "Ruweisat Ridge",
      at: [28.98, 30.72],
      objective: true,
      held: "allies",
    },
    {
      id: "halfa",
      name: "Alam el Halfa",
      at: [29.14, 30.665],
      objective: true,
      held: "allies",
    },
    {
      id: "munassib",
      name: "Deir el Munassib",
      at: [28.88, 30.56],
      objective: true,
      held: "axis",
    },
    {
      id: "himeimat",
      name: "Qaret el Himeimat",
      at: [28.66, 30.43],
      objective: true,
      held: "axis",
    },
    { id: "east", name: "Alexandria road", at: [29.35, 30.85] },
  ],
  factionPins: [
    [29.2, 30.6],
    [28.52, 30.7],
    [28.6, 30.5],
    [28.55, 30.88],
    [29.1, 30.5],
    [28.95, 30.42],
  ],
  entry: {
    allies: {
      points: [
        [29.3, 30.8],
        [29.3, 30.64],
        [29.3, 30.48],
      ],
    },
    axis: {
      points: [
        [28.42, 30.93],
        [28.42, 30.74],
        [28.42, 30.52],
      ],
    },
  },
  armour: {
    allies: [
      { model: "crusader", unit: "UK 7th Armoured Division" },
      { model: "crusader", unit: "UK 1st Armoured Division" },
      { model: "grant", unit: "UK 10th Armoured Division" },
      { model: "sherman", unit: "9th Armoured Brigade" },
      { model: "valentine", unit: "23rd Armoured Brigade" },
    ],
    axis: [
      { model: "panzer3", unit: "15. Panzer-Division" },
      { model: "panzer3", unit: "21. Panzer-Division" },
      { model: "panzer4f2", unit: "21. Panzer-Division" },
      { model: "m13", unit: '132ª Divisione corazzata "Ariete"' },
      { model: "m13", unit: '133ª Divisione corazzata "Littorio"' },
    ],
  },
  infantry: {
    allies: [
      { kind: "inf", short: "9 Aus", unit: "9th Australian Division" },
      { kind: "inf", short: "2 NZ", unit: "2nd New Zealand Division" },
      { kind: "inf", short: "51 HD", unit: "51st (Highland) Division" },
      { kind: "inf", short: "4 Ind", unit: "4th Indian Division" },
      { kind: "inf", short: "1 SA", unit: "1st South African Division" },
      { kind: "inf", short: "50 Div", unit: "50th (Northumbrian) Division" },
    ],
    axis: [
      { kind: "inf", short: "164 lAD", unit: "164. leichte Afrika-Division" },
      { kind: "inf", short: "90 lAD", unit: "90. leichte Afrika-Division" },
      { kind: "abn", short: "Ramcke", unit: "Fallschirmjäger-Brigade Ramcke" },
      {
        kind: "abn",
        short: "Folgore",
        unit: '185ª Divisione paracadutisti "Folgore"',
      },
      {
        kind: "inf",
        short: "Trento",
        unit: '102ª Divisione motorizzata "Trento"',
      },
      {
        kind: "inf",
        short: "Bologna",
        unit: '25ª Divisione fanteria "Bologna"',
      },
    ],
  },
  air: {
    by: { allies: ["hurricane", "p40"], axis: ["bf109", "ju87"] },
    units: { ju87: "Sturzkampfgeschwader 3, Luftwaffe" },
  },
  artillery: {
    allies: [
      {
        model: "pdr25",
        unit: "4th Field Regiment, Royal Artillery",
        at: [29.06, 30.86],
      },
      {
        model: "pdr25",
        unit: "2nd New Zealand Divisional Artillery",
        at: [29.08, 30.74],
      },
    ],
    axis: [
      { model: "flak88", unit: "Flak-Regiment 135", at: [28.62, 30.84] },
      { model: "lefh18", unit: "Artillerie-Regiment 33", at: [28.6, 30.7] },
    ],
  },
  start: [
    {
      force: "allies",
      at: "alamein",
      infantry: {
        kind: "inf",
        short: "9 Aus",
        unit: "9th Australian Division",
      },
    },
    {
      force: "allies",
      at: "ruweisat",
      infantry: {
        kind: "inf",
        short: "2 NZ",
        unit: "2nd New Zealand Division",
      },
    },
    {
      force: "allies",
      at: "halfa",
      infantry: {
        kind: "inf",
        short: "51 HD",
        unit: "51st (Highland) Division",
      },
    },
    {
      force: "allies",
      at: "alamein",
      armour: { model: "sherman", unit: "9th Armoured Brigade" },
    },
    {
      force: "allies",
      at: "ruweisat",
      armour: { model: "grant", unit: "UK 10th Armoured Division" },
    },
    {
      force: "allies",
      at: "halfa",
      armour: { model: "crusader", unit: "UK 7th Armoured Division" },
    },
    {
      force: "axis",
      at: "eisa",
      infantry: {
        kind: "inf",
        short: "164 lAD",
        unit: "164. leichte Afrika-Division",
      },
    },
    {
      force: "axis",
      at: "miteiriya",
      infantry: {
        kind: "inf",
        short: "Trento",
        unit: '102ª Divisione motorizzata "Trento"',
      },
    },
    {
      force: "axis",
      at: "munassib",
      infantry: {
        kind: "abn",
        short: "Folgore",
        unit: '185ª Divisione paracadutisti "Folgore"',
      },
    },
    {
      force: "axis",
      at: "kidney",
      armour: { model: "panzer3", unit: "15. Panzer-Division" },
    },
    {
      force: "axis",
      at: "sidi",
      armour: { model: "panzer4f2", unit: "21. Panzer-Division" },
    },
    {
      force: "axis",
      at: "himeimat",
      armour: { model: "m13", unit: '132ª Divisione corazzata "Ariete"' },
    },
  ],
  navy: [
    {
      force: "axis",
      model: "uboat",
      name: "U-559",
      cls: "Type VIIC U-boat, 29th U-boat Flotilla",
      path: [
        [28.7, 30.995],
        [28.98, 30.92],
        [29.26, 30.93],
      ],
    },
    {
      force: "allies",
      model: "mtb",
      name: "Motor torpedo boats",
      cls: "Vosper MTBs, Royal Navy (the Operation Bertram feint)",
      path: [
        [29.26, 30.965],
        [29.0, 30.95],
        [28.8, 30.985],
      ],
    },
  ],
  trains: [
    {
      force: "allies",
      rail: 0,
      span: [0.52, 0.74],
      name: "Supply train",
      unit: "Western Desert Railway, Royal Engineers",
      nation: "uk",
    },
    {
      force: "axis",
      rail: 0,
      span: [0.1, 0.3],
      name: "Supply train",
      unit: "Panzerarmee Afrika, from Mersa Matruh",
      nation: "de",
    },
  ],
  supply: {
    allies: {
      model: "bedford",
      unit: "Royal Army Service Corps, Eighth Army",
      depot: "fmc-202-el-imayid",
    },
    axis: {
      model: "opelblitz",
      unit: "Supply column, Panzerarmee Afrika",
      depot: "axis-supply-el-daba",
    },
  },
  raids: [
    {
      force: "allies",
      kind: "jeeps",
      jeep: "sas",
      name: "1st SAS Regiment",
      short: "1 SAS",
      path: [
        [29.05, 30.38],
        [28.75, 30.42],
        [28.52, 30.62],
        [28.5, 30.8],
        [28.52, 30.975],
      ],
      start: "SAS jeeps slip round the southern flank into the Axis rear",
      done: "SAS jeeps blow the railway and shoot up a supply column near {town}",
    },
  ],
  features: FEATURES,
  // No Axis headquarters on the map can be placed for 23 October: the Rommel Papers (p. 303) put Stumme's Panzerarmee HQ only "on the coast a few miles behind the front".
  hqWaiver: {
    side: "axis",
    note: "No sourced position for an Axis HQ on the map on 23 Oct 1942. Searched: Liddell Hart (ed.), The Rommel Papers (Collins 1953), pp. 303-320 (Panzerarmee HQ 'on the coast a few miles behind the front', 90th Light Division HQ, no places named; Rommel's CP by the Sidi Abd el Rahman mosque only from 31 Oct, p. 315); Maughan, Tobruk and El Alamein (AWM 1966), ch. 14 (scanned PDF, no text layer); Playfair, The Mediterranean and Middle East IV (HMSO 1966) and Barr, Pendulum of War (2004): not available online; Hamilton, The Full Monty (2001), Google Books: no location. Fliegerführer Afrika's HQ at El Daba (deZeng) lies just west of the map."
  },
  opening: "The Eighth Army's barrage opens along the Alamein line",
};

const scene: Scene = {
  id: "western-desert",
  kind: "tactical",
  forces: recordById("western-desert")!.forces,
  sources: [
    {
      title:
        "The Mediterranean and Middle East, vol. IV: The Destruction of the Axis Forces in Africa",
      author: "I. S. O. Playfair et al.",
      year: 1966,
      kind: "official",
    },
    {
      title: "Pendulum of War: The Three Battles of El Alamein",
      author: "Niall Barr",
      year: 2004,
      kind: "published",
    },
    {
      title: "Western Desert campaign",
      kind: "web",
      url: "https://en.wikipedia.org/wiki/Western_Desert_campaign",
    },
  ],
  summary:
    "For more than two years British Commonwealth and Axis armies fought back and forth along the coast of Egypt and Libya. The scene plays the opening of the Second Battle of El Alamein on 23 October 1942 (Operation Lightfoot), when the Eighth Army attacked through the minefields between the sea and the Qattara Depression.",
  outcome:
    "Allied victory. After twelve days the Axis line broke on 4 November 1942 and the Panzer Army Africa retreated across Libya.",
  aftermath:
    "The Eighth Army retook Tobruk on 13 November 1942 and Tripoli on 23 January 1943, and entered Tunisia in February 1943, where the Axis armies in Africa surrendered in May.",
  civilians:
    "The desert front was thinly peopled; Bedouin and coastal towns such as Tobruk, Benghazi and Mersa Matruh were bombed and changed hands several times. Millions of mines left at El Alamein have killed and injured civilians in Egypt ever since.",
  phases: [
    {
      date: "1940-09-13",
      title: "Italy invades Egypt",
      text: "The Italian Tenth Army advances to Sidi Barrani and halts.",
    },
    {
      date: "1940-12-09",
      title: "Operation Compass",
      text: "A small British and Indian force routs the Italian army and drives it out of Cyrenaica by February 1941.",
    },
    {
      date: "1941-11-18",
      title: "Operation Crusader",
      text: "The Eighth Army relieves the siege of Tobruk after weeks of tank fighting.",
    },
    {
      date: "1942-06-21",
      title: "Tobruk falls",
      text: "After the Battle of Gazala, Rommel takes Tobruk and pursues the Eighth Army into Egypt.",
    },
    {
      date: "1942-07-01",
      title: "First Alamein",
      text: "Auchinleck stops the Axis advance at El Alamein.",
    },
    {
      date: "1942-10-23",
      title: "Second Alamein",
      text: "Montgomery's Eighth Army attacks after a barrage of nearly 900 guns; the Axis line breaks on 4 November.",
    },
  ],
  data,
};

export default scene;
