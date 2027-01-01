import { recordById } from "../catalogue";
import type { Scene, TacticalData } from "../types";
import { FEATURES } from "./features/volcano-ryukyu";

const data: TacticalData = {
  id: "iwojima",
  name: "Iwo Jima",
  operation: "Operation Detachment",
  sides: ["allies", "japan"],
  date: { day: 19, month: "February", year: 1945, hour: 9, minute: 0 },
  terrain: "volcanic",
  bbox: { lon0: 141.272, lon1: 141.358, lat0: 24.738, lat1: 24.818 },
  land: [
    [
      [141.284, 24.749],
      [141.289, 24.744],
      [141.296, 24.746],
      [141.3, 24.752],
      [141.307, 24.757],
      [141.314, 24.762],
      [141.322, 24.768],
      [141.33, 24.774],
      [141.34, 24.78],
      [141.348, 24.789],
      [141.35, 24.797],
      [141.345, 24.805],
      [141.335, 24.812],
      [141.322, 24.813],
      [141.312, 24.808],
      [141.303, 24.8],
      [141.296, 24.79],
      [141.292, 24.78],
      [141.291, 24.77],
      [141.29, 24.762],
      [141.287, 24.756],
      [141.283, 24.753],
    ],
  ],
  rivers: [],
  roads: [
    ["airfield1", "airfield2", "motoyama", "airfield3", "kitano"],
    ["airfield2", "hill382"],
    ["suribachi", "airfield1"],
  ],
  woods: [
    [[141.338, 24.798], 0.004, 0.002],
    [[141.31, 24.795], 0.004, 0.002],
  ],
  marsh: [],
  // Runways come from the airfield features (sourced headings and lengths), drawn by the features layer.
  craters: [
    [[141.2885, 24.7495], 0.0045],
    [[141.2885, 24.7495], 0.003],
    [[141.2885, 24.7495], 0.0015],
  ],
  labels: [{ text: "Pacific Ocean", at: [141.335, 24.748], kind: "sea" }],
  towns: [
    {
      id: "suribachi",
      name: "Mount Suribachi",
      at: [141.2885, 24.7505],
      objective: true,
      held: "japan",
    },
    {
      id: "airfield1",
      name: "Airfield No. 1",
      at: [141.302, 24.766],
      objective: true,
      held: "japan",
    },
    {
      id: "airfield2",
      name: "Airfield No. 2",
      at: [141.32, 24.782],
      objective: true,
      held: "japan",
    },
    {
      id: "hill382",
      name: "Hill 382",
      at: [141.338, 24.79],
      objective: true,
      held: "japan",
    },
    {
      id: "motoyama",
      name: "Motoyama",
      at: [141.322, 24.795],
      objective: true,
      held: "japan",
    },
    {
      id: "airfield3",
      name: "Airfield No. 3",
      at: [141.331, 24.801],
      objective: true,
      held: "japan",
    },
    {
      id: "kitano",
      name: "Kitano Point",
      at: [141.322, 24.809],
      objective: true,
      held: "japan",
    },
  ],
  beaches: [
    {
      name: "Green",
      nation: "US",
      shore: [141.299, 24.7515],
      from: [141.296, 24.7475],
      to: [141.302, 24.7545],
    },
    {
      name: "Red",
      nation: "US",
      shore: [141.306, 24.7565],
      from: [141.303, 24.7545],
      to: [141.31, 24.7595],
    },
    {
      name: "Yellow",
      nation: "US",
      shore: [141.313, 24.7615],
      from: [141.311, 24.7605],
      to: [141.317, 24.7645],
    },
    {
      name: "Blue",
      nation: "US",
      shore: [141.321, 24.7675],
      from: [141.318, 24.7655],
      to: [141.326, 24.771],
    },
  ],
  factionPins: [
    [141.345, 24.756],
    [141.3, 24.812],
    [141.355, 24.775],
    [141.278, 24.785],
    [141.355, 24.81],
    [141.28, 24.765],
  ],
  entry: {
    allies: { beaches: true },
    japan: {
      points: [
        [141.322, 24.812],
        [141.338, 24.808],
        [141.31, 24.805],
      ],
    },
  },
  fleet: {
    from: [141.31, 24.741],
    to: [141.356, 24.766],
    ships: [
      {
        name: "USS Tennessee",
        cls: "Battleship, US Navy",
        model: "battleship",
      },
      { name: "USS Idaho", cls: "Battleship, US Navy", model: "battleship" },
      { name: "USS Nevada", cls: "Battleship, US Navy", model: "battleship" },
    ],
    craft: "LVT-4 amphibious tractor",
  },
  armour: {
    allies: [
      { model: "sherman", unit: "4th Marine Tank Battalion", nation: "US" },
      { model: "shermanusmc", unit: "5th Marine Tank Battalion", nation: "US" },
      { model: "shermanusmc", unit: "3rd Marine Tank Battalion", nation: "US" },
    ],
    japan: [
      { model: "chiha", unit: "26th Tank Regiment" },
      { model: "hago", unit: "26th Tank Regiment" },
    ],
  },
  infantry: {
    allies: [
      {
        kind: "inf",
        short: "4 MarDiv",
        unit: "4th Marine Division",
        nation: "US",
      },
      {
        kind: "inf",
        short: "5 MarDiv",
        unit: "5th Marine Division",
        nation: "US",
      },
      {
        kind: "inf",
        short: "3 MarDiv",
        unit: "3rd Marine Division",
        nation: "US",
      },
      {
        kind: "inf",
        short: "28 Mar",
        unit: "28th Marine Regiment",
        nation: "US",
      },
    ],
    japan: [
      { kind: "inf", short: "109 Div", unit: "109th Division" },
      { kind: "inf", short: "145 IR", unit: "145th Infantry Regiment" },
      { kind: "inf", short: "2 Mxd Bde", unit: "2nd Mixed Brigade" },
      { kind: "inf", short: "NGF", unit: "Naval Guard Force" },
    ],
  },
  air: { by: { allies: ["f4u", "f6f"], japan: ["a6m"] } },
  artillery: {
    allies: [
      {
        model: "howitzer105",
        unit: "13th Marine Regiment (artillery)",
        at: [141.312, 24.766],
      },
      {
        model: "howitzer105",
        unit: "14th Marine Regiment (artillery)",
        at: [141.32, 24.772],
      },
    ],
    japan: [
      {
        model: "type96",
        unit: "Type 96 15 cm howitzers, 109th Division",
        at: [141.335, 24.807],
      },
      {
        model: "spigot",
        unit: "Type 98 320 mm spigot mortar battery",
        at: [141.29, 24.752],
      },
    ],
  },
  start: [
    {
      force: "allies",
      at: "Red",
      infantry: { kind: "inf", short: "5 MarDiv", unit: "5th Marine Division" },
    },
    {
      force: "allies",
      at: "Green",
      infantry: { kind: "inf", short: "28 Mar", unit: "28th Marine Regiment" },
    },
    {
      force: "allies",
      at: "Yellow",
      infantry: { kind: "inf", short: "4 MarDiv", unit: "4th Marine Division" },
    },
    {
      force: "allies",
      at: "Blue",
      armour: { model: "shermanusmc", unit: "4th Marine Tank Battalion" },
    },
    {
      force: "japan",
      at: "suribachi",
      infantry: { kind: "inf", short: "NGF", unit: "Naval Guard Force" },
    },
    {
      force: "japan",
      at: "airfield2",
      infantry: {
        kind: "inf",
        short: "145 IR",
        unit: "145th Infantry Regiment",
      },
    },
    {
      force: "japan",
      at: "hill382",
      infantry: { kind: "inf", short: "2 Mxd Bde", unit: "2nd Mixed Brigade" },
    },
    {
      force: "japan",
      at: "motoyama",
      armour: { model: "chiha", unit: "26th Tank Regiment" },
    },
    {
      force: "japan",
      at: "airfield1",
      armour: { model: "hago", unit: "26th Tank Regiment" },
    },
  ],
  navy: [
    {
      force: "japan",
      model: "isub",
      name: "I-370",
      cls: "Type D1 submarine carrying Kaiten, Imperial Japanese Navy",
      path: [
        [141.358, 24.752],
        [141.34, 24.741],
        [141.318, 24.738],
      ],
    },
  ],
  supply: {
    allies: {
      model: "dukw",
      unit: "Amphibian truck company, V Amphibious Corps",
      depot: "beach-dumps-landing-beaches",
    },
  },
  features: FEATURES,
  opening:
    "Marines of the 4th and 5th Divisions hit the beaches below Suribachi",
};

const scene: Scene = {
  id: "volcano-ryukyu",
  kind: "tactical",
  forces: recordById("volcano-ryukyu")!.forces,
  sources: [
    {
      title: "Iwo Jima: Amphibious Epic",
      author: "Whitman S. Bartley",
      year: 1954,
      kind: "official",
    },
    {
      title: "Okinawa: The Last Battle",
      author:
        "Roy E. Appleman, James M. Burns, Russell A. Gugeler and John Stevens",
      year: 1948,
      kind: "official",
      url: "https://history.army.mil/html/books/005/5-11-1/index.html",
    },
    {
      title: "Western Pacific Operations",
      author: "George W. Garand and Truman R. Strobridge",
      year: 1971,
      kind: "official",
    },
  ],
  summary:
    "In 1945 American forces, with the British Pacific Fleet, took islands close enough to Japan for airfields and an invasion base. The scene plays the landing on Iwo Jima on 19 February 1945 (Operation Detachment).",
  outcome:
    "Allied victory. Iwo Jima was declared secure on 26 March after five weeks; nearly all of its roughly 21,000 Japanese defenders died. On Okinawa, invaded on 1 April, organised resistance ended in late June.",
  aftermath:
    "Iwo Jima's airfields served as emergency landing grounds for B-29s bombing Japan, and Okinawa was to be the base for the invasion of Japan, which the surrender of August 1945 made unnecessary.",
  civilians:
    "Iwo Jima's civilians had been evacuated in 1944. On Okinawa an estimated 75,000 to 140,000 civilians died or went missing, killed in the fighting, by starvation and disease, or driven to suicide (Wikipedia, 'Battle of Okinawa', casualties).",
  phases: [
    {
      date: "1945-02-19",
      title: "Iwo Jima",
      text: "Two Marine divisions land on the island's south-east beaches; a third follows.",
    },
    {
      date: "1945-02-23",
      title: "Mount Suribachi",
      text: "Marines raise the flag on the volcano at the island's southern tip.",
    },
    {
      date: "1945-03-26",
      title: "Iwo Jima secured",
      text: "The last organised Japanese attack is beaten off.",
    },
    {
      date: "1945-04-01",
      title: "Okinawa",
      text: "The US Tenth Army lands on Okinawa's west coast almost unopposed.",
    },
    {
      date: "1945-04-07",
      title: "Yamato sunk",
      text: "Carrier aircraft sink the battleship Yamato on her one-way sortie.",
    },
    {
      date: "1945-06-21",
      title: "Organised resistance ends",
      text: "The Japanese 32nd Army's last positions in southern Okinawa fall.",
    },
  ],
  data,
};

export default scene;
