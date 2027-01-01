/*
  The Arctic and Antarctica, April 1940 – 1945 (spec §11, "Operational";
  plan Task 8k): Greenland, the weather-station war on its north-east coast,
  and the two things that happened in the far south, a raid on the whaling
  fleet and Operation Tabarin.

  The record's area runs from 83° N to 78° S, with the whole Atlantic
  between. The map has one scale, true near the equator, so the Arctic and
  the Antarctic look stretched from east to west. Only the ground of the
  Arctic story is shaded (Greenland, Iceland, Norway and Denmark); the war
  in Europe and Africa has records of its own. No ground is shaded in
  Antarctica: nobody fought there and the claims were disputed.

  Conn, Engelman and Fairchild are the official source for the American
  part. No official source for the fighting of the sledge patrol or for
  Operation Tabarin was found on a site open to this work; those rest on
  Wikipedia and are marked so. The Arctic convoys are a separate record.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { ARCTIC_ANTARCTICA_LAND } from "./geo/arctic-and-antarctica";
import { DENMARK, GREENLAND, ICELAND, NORWAY } from "./geo/k-arctic-ground";

const GUARD = "Conn, Engelman and Fairchild, Guarding the United States and Its Outposts (CMH 1964)";
const R1 = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const R3A = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const GREEN = "Wikipedia, 'Greenland in World War II'";
const TABARIN = "Wikipedia, 'Operation Tabarin'";
const NE = "Natural Earth 1:50m countries, today's borders; there was no front line";

/** Spitsbergen, evacuated in 1941 and later garrisoned by the Allies, is not shaded. */
const OCCUPIED = [...NORWAY, ...DENMARK];

const data: OperationalData = {
  bbox: { lon0: -75, lon1: 25, lat0: -78, lat1: 83 },
  land: ARCTIC_ANTARCTICA_LAND,
  rivers: [],
  labels: [
    { text: "Greenland", at: [-41, 73.5], kind: "country" },
    { text: "Iceland", at: [-18.6, 64.9], kind: "country" },
    { text: "Norway", at: [9.4, 61.2], kind: "country" },
    { text: "Spitsbergen", at: [16.5, 78.6], kind: "region" },
    { text: "Greenland Sea", at: [-5, 75.5], kind: "sea" },
    { text: "North Atlantic", at: [-38, 45], kind: "sea" },
    { text: "South Atlantic", at: [-14, -30], kind: "sea" },
    { text: "Southern Ocean", at: [0, -63], kind: "sea" },
    { text: "Antarctica", at: [2, -75.5], kind: "region" },
  ],
  cities: [
    { name: "Reykjavik", at: [-21.94, 64.15], capital: true },
    { name: "Godthaab (Nuuk)", at: [-51.72, 64.18], capital: true },
    { name: "Scoresbysund", at: [-21.97, 70.49] },
    { name: "Tromsø", at: [18.96, 69.65] },
    { name: "Port Stanley", at: [-57.85, -51.7] },
  ],
  phases: [
    {
      date: "1940-06-10",
      source: `Denmark and Norway occupied by Germany by 10 June 1940, Iceland by Britain from 10 May (${R1}, p. 345). Greenland, Danish and out of touch with Copenhagen, is left unshaded (${GUARD}, pp. 442–444). ${NE}`,
      front: { allies: ICELAND, germany: OCCUPIED },
      moves: [
        { force: "allies", formation: "Royal Marines to Iceland", path: [[-5.2, 56], [-10, 59.5], [-18, 62.6], [-22.8, 64]] },
        { force: "germany", formation: "Weather parties from Norway", path: [[5.5, 63], [-2, 67.5], [-12, 70.2], [-20.5, 70.4]] },
      ],
      battles: [
        { name: "Iceland occupied", at: [-21.94, 64.15], date: "1940-05-10", kind: "occupation", text: "Royal Marines from the cruisers Berwick and Glasgow land at Reykjavik.", source: `${R1}, p. 345` },
        { name: "German-run weather stations", at: [-22.6, 71.4], date: "1940-08-31", kind: "raid", text: "Germany sends parties from Norway to set up weather stations near Scoresby Sound. A British and Norwegian party takes the stations apart, and a few weeks later a ship with about fifty Germans on board is intercepted.", source: `${GUARD}, p. 449 (late August or early September; position approximate)` },
      ],
    },
    {
      date: "1941-01-14",
      source: `As in 1940: ${NE}`,
      front: { allies: ICELAND, germany: OCCUPIED },
      moves: [
        { force: "germany", formation: "Raider Pinguin", path: [[-28, -20], [-22, -38], [-12, -51], [-3.4, -57.4]] },
      ],
      battles: [
        { name: "Whaling fleet captured", at: [-2.5, -58], date: "1941-01-14", to: "1941-01-15", kind: "raid", text: "The disguised raider Pinguin takes three Norwegian whale factory ships and eleven of their catchers in two days, without a fight.", source: `${R1}, p. 384. Roskill gives no position; the marker is approximate` },
      ],
    },
    {
      date: "1941-07-07",
      source: `Greenland under American protection by the agreement of 9 April 1941 (${GUARD}, pp. 444–445), with American troops at Narsarssuak from early July (pp. 452–453). ${NE}`,
      front: { allies: [...GREENLAND, ...ICELAND], germany: OCCUPIED },
      moves: [
        { force: "allies", formation: "US force to Narsarssuak", path: [[-70.5, 41.6], [-60, 44], [-50.5, 50], [-49.5, 57.5], [-46.6, 60.4]] },
      ],
      battles: [
        { name: "The Buskoe", at: [-20.2, 73.4], date: "1941-09-12", kind: "raid", text: "An American coast guard cutter seizes the Norwegian trawler Buskoe, which had put a weather party ashore, in Mackenzie Bay. The United States was still neutral.", source: `${GUARD}, p. 458; position approximate` },
      ],
    },
    {
      date: "1943-03-23",
      source: `As in 1941. The German weather party held no more than its hut and its surroundings on Sabine Island (${GREEN}). ${NE}`,
      front: { allies: [...GREENLAND, ...ICELAND], germany: OCCUPIED },
      moves: [
        { force: "germany", formation: "Weather party Holzauge", path: [[-19.1, 74.6], [-20.2, 74.4], [-21.1, 74.15]] },
        { force: "allies", formation: "US bombers from Iceland", path: [[-20.5, 65.8], [-19.5, 69], [-18, 72.5], [-18.6, 74.3]] },
      ],
      battles: [
        { name: "Eskimonæs", at: [-21.3, 74.1], date: "1943-03-23", to: "1943-03-25", text: "Found by the sledge patrol on 11 March, the Germans attack its headquarters, take it and burn it two days later. The patrol escapes on foot.", source: `${GREEN}` },
        { name: "Sandodden", at: [-20.3, 74.5], date: "1943-03-26", text: "Corporal Eli Knudsen is shot in an ambush. He was the only man the patrol lost in the war.", source: `${GREEN}; position approximate` },
        { name: "Sabine Island bombed", at: [-19.1, 74.6], date: "1943-05-14", kind: "air", text: "American bombers from Iceland attack the station. Its party had already been flown out, all but one.", source: `${GREEN} (14 May; Wikipedia's article on the Sirius patrol gives 25 May)` },
        { name: "Spitsbergen shelled", at: [14.2, 78.1], date: "1943-09-08", kind: "raid", text: "The battleships Tirpitz and Scharnhorst destroy the installations of the Norwegian garrison.", source: `${R3A}, p. 63 (6–8 September)` },
      ],
    },
    {
      date: "1944-02-03",
      source: `As in 1943. ${NE}. The British bases in Antarctica are marked, not shaded`,
      front: { allies: [...GREENLAND, ...ICELAND], germany: OCCUPIED },
      moves: [
        { force: "allies", formation: "Operation Tabarin", path: [[-57.5, -52.2], [-58.5, -57], [-60.2, -62.6]] },
      ],
      battles: [
        { name: "Deception Island", at: [-60.6, -62.98], date: "1944-02-03", kind: "occupation", text: "A small British party sets up Base B, and on 11 February its main base at Port Lockroy. The aim is to hold Britain's claim against Argentina's and to deny the harbours to raiders. There is no fighting.", source: TABARIN },
        { name: "Bassgeiger", at: [-18, 75], date: "1944-04-22", text: "Six men of the sledge patrol attack a German weather station on Shannon Island. A German lieutenant is killed. The rest are flown out on 3 June.", source: `${GREEN}; position approximate` },
      ],
    },
    {
      date: "1944-10-04",
      source: `As in 1943. ${NE}`,
      front: { allies: [...GREENLAND, ...ICELAND], germany: OCCUPIED },
      moves: [
        { force: "allies", formation: "US icebreaker Eastwind", path: [[-16, 69.5], [-13, 73], [-14.5, 76], [-16.8, 77]] },
      ],
      battles: [
        { name: "Edelweiss II", at: [-18.2, 77], date: "1944-10-04", text: "American soldiers landed from the icebreaker Eastwind capture the last German party with its station. The Eastwind also seizes a German supply ship, which joins the US Coast Guard as Eastbreeze.", source: `${GREEN}. The article gives October in one place and 4 November in another; the day in October in general use is taken here, and the position is approximate` },
      ],
    },
    {
      date: "1945-05-08",
      source: `The day of the German surrender, with Norway and Denmark still in German hands. ${NE}`,
      front: { allies: [...GREENLAND, ...ICELAND], germany: OCCUPIED },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "allies", name: "Greenland Base Command", label: "Greenland BC", at: [-45.4, 61.16], from: "1941-11-26", to: "1945-05-08", source: `${GUARD}, pp. 454–455 (at Narsarssuak; the end date is this map's)` },
    { force: "allies", name: "North-East Greenland Sledge Patrol", label: "Sledge Patrol", at: [-21.3, 74.1], from: "1941-07-07", to: "1943-03-23", source: `${GUARD}, pp. 457–458; Wikipedia, 'Sirius Dog Sled Patrol' (headquarters at Eskimonæs; organised in the summer of 1941, the day approximate)` },
  ],
  bases: [
    { force: "allies", kind: "airfield", name: "Narsarssuak (Bluie West 1)", label: "Bluie West 1", at: [-45.4, 61.16], from: "1941-07-07", to: "1945", source: `${GUARD}, pp. 452–453` },
    { force: "allies", kind: "airfield", name: "Søndre Strømfjord (Bluie West 8)", label: "Bluie West 8", at: [-50.7, 67.0], from: "1941-09", to: "1945", source: `${GUARD}, p. 453` },
    { force: "allies", kind: "airfield", name: "Angmagssalik (Bluie East 2)", label: "Bluie East 2", at: [-37.6, 65.6], from: "1941-11", to: "1945", source: `${GUARD}, pp. 454, 458 (the first month is approximate)` },
    { force: "allies", kind: "depot", name: "Ivigtut cryolite mine", label: "Ivigtut", at: [-48.17, 61.2], from: "1941-07-07", to: "1945", source: `${GUARD}, pp. 448–449, 457` },
    { force: "germany", kind: "depot", name: "Weather station Holzauge, Sabine Island", label: "Holzauge", at: [-19.1, 74.6], from: "1943-03-11", to: "1943-05-14", source: `${GREEN} (shown from the day it was found)` },
    { force: "germany", kind: "depot", name: "Weather station Bassgeiger, Shannon Island", label: "Bassgeiger", at: [-18, 75], from: "1944-02-03", to: "1944-06-03", source: `${GREEN} (there from the autumn of 1943; shown for the phase of the attack; position approximate)` },
    { force: "allies", kind: "port", name: "Port Lockroy (Base A)", label: "Port Lockroy", at: [-63.5, -64.83], from: "1944-02-11", to: "1945", source: TABARIN },
    { force: "allies", kind: "port", name: "Hope Bay (Base D)", label: "Hope Bay", at: [-57, -63.4], from: "1945-02", to: "1945", source: TABARIN },
  ],
};

const scene: Scene = {
  id: "arctic-and-antarctica",
  kind: "operational",
  forces: recordById("arctic-and-antarctica")!.forces,
  sources: [
    { title: "Guarding the United States and Its Outposts (US Army in World War II), ch. XVII: Greenland, Arctic Outpost", author: "Stetson Conn, Rose C. Engelman and Byron Fairchild (CMH)", year: 1964, page: "pp. 442–458", url: "https://www.ibiblio.org/hyperwar/USA/USA-WH-Guard/USA-WH-Guard-17.html", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill (HMSO)", year: 1954, page: "pp. 345, 384", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 1", author: "S. W. Roskill (HMSO)", year: 1960, page: "p. 63", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-1", kind: "official" },
    { title: "Greenland in World War II; Sirius Dog Sled Patrol", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Greenland_in_World_War_II", kind: "web" },
    { title: "Operation Tabarin; Antarctica during World War II", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Operation_Tabarin", kind: "web" },
  ],
  summary:
    "Weather for Europe comes from the west and north, so both sides wanted stations in Greenland. The island also had the cryolite mine at Ivigtut, on which aluminium for aircraft depended, and room for airfields on the way to Britain. The United States took it under protection in April 1941. On the empty north-east coast a patrol of a few men with dog sledges hunted for German weather parties until 1944. In the far south a German raider captured a whaling fleet, and Britain put small parties ashore to hold its claim.",
  outcome:
    "Every German station in north-east Greenland was found, driven out or captured, though two of the parties worked through a winter first. The American airfields served the ferry route to Britain (Guarding, pp. 452–458; Wikipedia, 'Greenland in World War II').",
  aftermath:
    "The sledge patrol was kept up after the war, and is known today as the Sirius patrol. The British bases in Antarctica were the start of a permanent presence (Wikipedia, 'Sirius Dog Sled Patrol', 'Operation Tabarin').",
  phases: [
    { date: "1940-06-10", title: "Denmark and Norway fall", text: "Germany's occupation of Denmark on 9 April cuts Greenland off. British marines land in Iceland on 10 May. That summer Germany sends weather parties to Greenland's east coast, and they are cleared away (Roskill, vol. I, p. 345; Guarding, pp. 442–449)." },
    { date: "1941-01-14", title: "The whaling fleet", text: "Far to the south, the raider Pinguin captures the Norwegian whaling fleet at work in the Antarctic (Roskill, vol. I, p. 384)." },
    { date: "1941-07-07", title: "The United States in Greenland", text: "By an agreement with the Danish minister in Washington on 9 April 1941 the United States may build bases. The first force reaches Narsarssuak early in July, and that summer the sledge patrol is set up on the north-east coast (Guarding, pp. 444–458)." },
    { date: "1943-03-23", title: "The sledge patrol's war", text: "On 11 March the patrol finds a German weather station on Sabine Island. The Germans follow and burn the patrol's headquarters, and one Dane is killed. In April a patrolman captures the German commander and takes him to Scoresby Sound (Wikipedia, 'Greenland in World War II')." },
    { date: "1944-02-03", title: "Operation Tabarin", text: "A British party of fourteen winters at Deception Island and Port Lockroy, the first British stations in the Antarctic to be manned all year. In Greenland the patrol attacks a second German station on 22 April (Wikipedia, 'Operation Tabarin', 'Greenland in World War II')." },
    { date: "1944-10-04", title: "The last weather parties", text: "American coast guard ships catch two new German expeditions before they can settle in (Wikipedia, 'Greenland in World War II')." },
    { date: "1945-05-08", title: "The end", text: "Germany surrenders. In the south a further British base has been open at Hope Bay since February 1945 (Wikipedia, 'Operation Tabarin')." },
  ],
  data,
};

export default scene;
