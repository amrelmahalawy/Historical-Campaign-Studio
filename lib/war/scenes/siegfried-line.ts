import { recordById } from "../catalogue";
import type { Scene, TacticalData } from "../types";
import { FEATURES } from "./features/siegfried-line";

const data: TacticalData = {
  id: "ardennes",
  name: "Ardennes",
  operation: "Battle of the Bulge",
  sides: ["allies", "germany"],
  date: { day: 16, month: "December", year: 1944, hour: 5, minute: 30 },
  terrain: "snow",
  weather: "snow",
  bbox: { lon0: 5.3, lon1: 6.42, lat0: 49.9, lat1: 50.5 },
  // Liège–Luxembourg line through Trois-Ponts, Vielsalm, Gouvy and Clervaux, and line 163 to Bastogne.
  rail: [
    [
      [5.85, 50.52],
      [5.87, 50.37],
      [5.91, 50.28],
      [5.94, 50.19],
      [6.0, 50.1],
      [6.03, 50.055],
      [6.06, 49.94],
    ],
    [
      [5.94, 50.19],
      [5.82, 50.1],
      [5.716, 50.0],
      [5.65, 49.9],
    ],
  ],
  land: [],
  rivers: [
    [
      [5.33, 50.3],
      [5.45, 50.22],
      [5.57, 50.18],
      [5.65, 50.12],
      [5.79, 50.13],
      [5.83, 50.2],
    ],
    [
      [5.6, 50.45],
      [5.75, 50.42],
      [5.87, 50.37],
      [5.93, 50.39],
      [6.03, 50.43],
    ],
    [
      [5.91, 50.28],
      [5.88, 50.34],
      [5.87, 50.37],
    ],
    [
      [6.13, 50.18],
      [6.1, 50.1],
      [6.13, 50.0],
      [6.2, 49.93],
    ],
    [
      [5.75, 49.87],
      [5.95, 49.9],
      [6.13, 49.92],
    ],
  ],
  roads: [
    ["marche", "laroche", "houffalize", "stvith", "losheim"],
    ["bastogne", "houffalize"],
    ["bastogne", "wiltz", "clervaux"],
    ["bastogne", "marche"],
    ["malmedy", "stavelot", "trois", "vielsalm", "stvith"],
    ["clervaux", "stvith", "malmedy"],
    ["losheim", "malmedy"],
  ],
  woods: [
    [[5.45, 50.33], 0.07, 0.03],
    [[5.6, 50.05], 0.06, 0.025],
    [[5.95, 50.2], 0.06, 0.03],
    [[6.2, 50.4], 0.07, 0.025],
    [[5.75, 50.3], 0.05, 0.02],
    [[6.25, 50.12], 0.06, 0.03],
    [[5.4, 49.97], 0.05, 0.02],
    [[6.0, 50.47], 0.05, 0.015],
    [[5.85, 49.98], 0.04, 0.02],
  ],
  marsh: [[[6.07, 50.49], 0.08, 0.015]],
  borders: [
    [
      [5.8, 49.8],
      [5.75, 49.95],
      [5.8, 50.05],
      [5.95, 50.13],
      [6.03, 50.17],
      [6.13, 50.18],
    ],
    [
      [6.13, 50.18],
      [6.1, 50.1],
      [6.13, 50.0],
      [6.2, 49.93],
      [6.33, 49.83],
    ],
    [
      [6.13, 50.18],
      [6.2, 50.28],
      [6.3, 50.33],
      [6.33, 50.4],
      [6.28, 50.5],
      [6.3, 50.6],
    ],
  ],
  labels: [
    { text: "Belgium", at: [5.55, 50.42], kind: "country" },
    { text: "Luxembourg", at: [5.98, 49.94], kind: "country" },
    { text: "Germany", at: [6.38, 50.2], kind: "country" },
    { text: "Hautes Fagnes", at: [6.08, 50.5], kind: "region" },
  ],
  towns: [
    {
      id: "bastogne",
      name: "Bastogne",
      at: [5.716, 50.0],
      objective: true,
      held: "allies",
    },
    {
      id: "houffalize",
      name: "Houffalize",
      at: [5.79, 50.13],
      objective: true,
      held: "allies",
    },
    {
      id: "stvith",
      name: "St. Vith",
      at: [6.12, 50.28],
      objective: true,
      held: "allies",
    },
    {
      id: "malmedy",
      name: "Malmedy",
      at: [6.03, 50.425],
      objective: true,
      held: "allies",
    },
    {
      id: "stavelot",
      name: "Stavelot",
      at: [5.93, 50.39],
      objective: true,
      held: "allies",
    },
    {
      id: "vielsalm",
      name: "Vielsalm",
      at: [5.91, 50.28],
      objective: true,
      held: "allies",
    },
    {
      id: "clervaux",
      name: "Clervaux",
      at: [6.03, 50.055],
      objective: true,
      held: "germany",
    },
    {
      id: "losheim",
      name: "Losheim Gap",
      at: [6.26, 50.36],
      objective: true,
      held: "germany",
    },
    {
      id: "wiltz",
      name: "Wiltz",
      at: [5.93, 49.97],
      objective: true,
      held: "allies",
    },
    { id: "laroche", name: "La Roche", at: [5.57, 50.18] },
    { id: "marche", name: "Marche", at: [5.34, 50.23] },
    { id: "trois", name: "Trois-Ponts", at: [5.87, 50.37] },
  ],
  factionPins: [
    [5.4, 50.08],
    [6.38, 50.28],
    [5.38, 50.45],
    [6.35, 50.05],
    [5.6, 50.47],
    [6.2, 49.95],
  ],
  entry: {
    allies: {
      points: [
        [5.3, 50.4],
        [5.3, 50.15],
        [5.45, 49.9],
        [5.75, 49.88],
      ],
    },
    germany: {
      points: [
        [6.44, 50.45],
        [6.44, 50.25],
        [6.4, 50.05],
      ],
    },
  },
  armour: {
    allies: [
      { model: "sherman76", unit: "US 4th Armored Division" },
      { model: "sherman", unit: "US 10th Armored Division" },
      { model: "sherman76", unit: "US 7th Armored Division" },
      { model: "m36", unit: "US 703rd Tank Destroyer Battalion" },
      { model: "m18", unit: "US 705th Tank Destroyer Battalion" },
    ],
    germany: [
      { model: "kingtiger", unit: "schwere Panzer-Abteilung 506" },
      { model: "panther", unit: "Panzer-Lehr-Division" },
      { model: "panther", unit: "116. Panzer-Division" },
      { model: "panzer4", unit: "2. Panzer-Division" },
      { model: "stug3", unit: "Sturmgeschütz-Brigade 244" },
    ],
  },
  infantry: {
    allies: [
      { kind: "abn", short: "101 Abn", unit: "US 101st Airborne Division" },
      { kind: "abn", short: "82 Abn", unit: "US 82nd Airborne Division" },
      { kind: "inf", short: "106 Inf", unit: "US 106th Infantry Division" },
      { kind: "inf", short: "28 Inf", unit: "US 28th Infantry Division" },
      { kind: "inf", short: "2 Inf", unit: "US 2nd Infantry Division" },
      { kind: "inf", short: "99 Inf", unit: "US 99th Infantry Division" },
    ],
    germany: [
      { kind: "inf", short: "26 VGD", unit: "26. Volksgrenadier-Division" },
      { kind: "inf", short: "560 VGD", unit: "560. Volksgrenadier-Division" },
      { kind: "inf", short: "18 VGD", unit: "18. Volksgrenadier-Division" },
      { kind: "abn", short: "5 FJD", unit: "5. Fallschirmjäger-Division" },
      { kind: "inf", short: "62 VGD", unit: "62. Volksgrenadier-Division" },
    ],
  },
  air: {
    by: { allies: ["p47", "p51"], germany: ["bf109", "fw190"] },
    units: { bf109: "Jagdgeschwader 3, Luftwaffe" },
  },
  artillery: {
    allies: [
      {
        model: "howitzer105",
        unit: "463rd Parachute Field Artillery Battalion",
        at: [5.66, 50.03],
      },
      {
        model: "longtom",
        unit: "US 955th Field Artillery Battalion (155 mm)",
        at: [5.62, 50.36],
      },
    ],
    germany: [
      {
        model: "nebelwerfer",
        unit: "Volks-Werfer-Brigade 7",
        at: [6.33, 50.3],
      },
      { model: "lefh18", unit: "Volks-Artillerie-Korps 401", at: [6.3, 50.1] },
    ],
  },
  start: [
    {
      force: "allies",
      at: "bastogne",
      infantry: {
        kind: "abn",
        short: "101 Abn",
        unit: "US 101st Airborne Division",
      },
    },
    {
      force: "allies",
      at: "stvith",
      infantry: {
        kind: "inf",
        short: "106 Inf",
        unit: "US 106th Infantry Division",
      },
    },
    {
      force: "allies",
      at: "wiltz",
      infantry: {
        kind: "inf",
        short: "28 Inf",
        unit: "US 28th Infantry Division",
      },
    },
    {
      force: "allies",
      at: "malmedy",
      infantry: {
        kind: "inf",
        short: "99 Inf",
        unit: "US 99th Infantry Division",
      },
    },
    {
      force: "allies",
      at: "stvith",
      armour: { model: "sherman76", unit: "US 7th Armored Division" },
    },
    {
      force: "allies",
      at: "bastogne",
      armour: { model: "m18", unit: "US 705th Tank Destroyer Battalion" },
    },
    {
      force: "germany",
      at: "losheim",
      armour: { model: "kingtiger", unit: "schwere Panzer-Abteilung 506" },
    },
    {
      force: "germany",
      at: "losheim",
      armour: { model: "panther", unit: "116. Panzer-Division" },
    },
    {
      force: "germany",
      at: "clervaux",
      armour: { model: "panther", unit: "Panzer-Lehr-Division" },
    },
    {
      force: "germany",
      at: "clervaux",
      infantry: {
        kind: "inf",
        short: "26 VGD",
        unit: "26. Volksgrenadier-Division",
      },
    },
    {
      force: "germany",
      at: "losheim",
      infantry: {
        kind: "inf",
        short: "18 VGD",
        unit: "18. Volksgrenadier-Division",
      },
    },
  ],
  trains: [
    {
      force: "allies",
      rail: 0,
      span: [0, 0.5],
      name: "Supply train",
      unit: "US Army Transportation Corps",
      nation: "us",
    },
  ],
  supply: {
    allies: {
      model: "cckw",
      unit: "Quartermaster truck company, First US Army",
      depot: "us-francorchamps-fuel-dump",
    },
    germany: {
      model: "opelblitz",
      unit: "Fuel column, 6th Panzer Army",
      depot: "de-kall-supply-area",
    },
  },
  raids: [
    {
      force: "germany",
      kind: "jeeps",
      jeep: "us",
      name: "Panzer Brigade 150 (Operation Greif)",
      short: "PZB 150",
      path: [
        [6.42, 50.4],
        [6.26, 50.36],
        [6.03, 50.425],
        [5.93, 50.39],
        [5.6, 50.45],
        [5.32, 50.42],
      ],
      start: "Skorzeny's commandos in captured US jeeps slip through the lines",
      done: "Greif commandos switch signposts and cut telephone lines near {town}",
    },
  ],
  features: FEATURES,
  opening: "German artillery opens up along the Ardennes front at dawn",
};

const scene: Scene = {
  id: "siegfried-line",
  kind: "tactical",
  forces: recordById("siegfried-line")!.forces,
  sources: [
    {
      title: "The Siegfried Line Campaign",
      author: "Charles B. MacDonald",
      year: 1963,
      kind: "official",
      url: "https://history.army.mil/html/books/007/7-7-1/index.html",
    },
    {
      title: "The Ardennes: Battle of the Bulge",
      author: "Hugh M. Cole",
      year: 1965,
      kind: "official",
      url: "https://history.army.mil/html/books/007/7-8-1/index.html",
    },
    {
      title: "Battle of the Bulge",
      kind: "web",
      url: "https://en.wikipedia.org/wiki/Battle_of_the_Bulge",
    },
  ],
  summary:
    "In autumn 1944 the Allied armies reached Germany's western border and fought along the Siegfried Line, from Arnhem to Aachen and the Hürtgen Forest. The scene plays the German counteroffensive in the Ardennes that opened on 16 December 1944, the Battle of the Bulge.",
  outcome:
    "Allied victory. The German attack failed to reach the Meuse; Bastogne held and was relieved on 26 December, and by 25 January 1945 the bulge was gone.",
  aftermath:
    "Germany lost the reserves it had gathered for the offensive. The Allies closed up to the Rhine in February and March 1945 and crossed it in March.",
  civilians:
    "About 3,000 civilians were killed in the Ardennes fighting, some of them shot by German units, as at Stavelot (Wikipedia, 'Battle of the Bulge', casualties).",
  phases: [
    {
      date: "1944-09-17",
      title: "Market Garden",
      text: "Airborne and armoured forces try to cross the Rhine at Arnhem and fail.",
    },
    {
      date: "1944-10-21",
      title: "Aachen",
      text: "The first German city to fall to the Allies surrenders.",
    },
    {
      date: "1944-12-16",
      title: "The Ardennes offensive",
      text: "Three German armies attack thinly held American lines in the Ardennes.",
    },
    {
      date: "1944-12-26",
      title: "Bastogne relieved",
      text: "Patton's Third Army breaks through to the surrounded town.",
    },
    {
      date: "1945-01-25",
      title: "The bulge is gone",
      text: "The front is back roughly where it stood on 16 December.",
    },
  ],
  data,
};

export default scene;
