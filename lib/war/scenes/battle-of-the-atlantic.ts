/**
 * Battle of the Atlantic, 1939–45 (spec §11, naval pilot; plan Task 8c).
 *
 * The convoys and their escorts, the U-boat bases in Germany, France and
 * Norway, the Allied ports, the two U-boat and Western Approaches HQs, the
 * air cover over the sea phase by phase (the mid-Atlantic gap opening and
 * closing), Bismarck's sortie and the first wave of Paukenschlag, and ships
 * sunk as quiet dated markers.
 *
 * Positions: convoy waypoints at their attacks are the sinkings' positions
 * (uboat.net, Wikipedia's lists of shipwrecks); waypoints between them are
 * ours and approximate, and each source says so. Air cover is drawn as the
 * union of range circles round the bases the sources name, at the ranges
 * they give; it is a schematic of the gap, not a traced map.
 */
import { ATLANTIC_LAND } from "./geo/atlantic";
import type { LonLat, NavalData, Scene } from "../types";
import { recordById } from "../catalogue";

const RECORD = recordById("battle-of-the-atlantic")!;

const PHASES = [
  {
    date: "1939-09-03",
    title: "The first evening of the war",
    text: "Britain declares war at 11:00. That evening U-30 torpedoes the liner Athenia north-west of Ireland. Convoys start at once (HX 1 sails from Halifax on 16 September); air patrols reach only a few hundred miles from Britain and Nova Scotia."
  },
  {
    date: "1940-07-07",
    title: "The first happy time",
    text: "With France fallen, U-boats work from Lorient (the first boat came in on 7 July), then Brest and St-Nazaire, hundreds of miles nearer the convoy routes. Escorts are few. In October SC 7 loses 20 ships and HX 79, a day later, 12."
  },
  {
    date: "1941-05-20",
    title: "The air gap and end-to-end escort",
    text: "The Newfoundland Escort Force is formed at St John's on 20 May, so convoys can be escorted all the way across. Aircraft from Britain, Iceland and Newfoundland cover about 450 miles from their bases, leaving a gap south of Greenland where the packs gather. Bismarck breaks out and is sunk (21–27 May); SC 42 loses 16 ships off Greenland in September."
  },
  {
    date: "1942-01-12",
    title: "The second happy time",
    text: "With the United States at war, long-range U-boats strike its east coast (Operation Paukenschlag, or Drumbeat): the first ship, Cyclops, is sunk on 12 January. Coastal shipping sails without convoy or blackout for months, and losses are the heaviest of the war until convoys are organised along the coast."
  },
  {
    date: "1943-03-05",
    title: "HX 229 and SC 122",
    text: "In March the packs find two eastbound convoys in the gap: about forty U-boats sink 22 ships between them for the loss of one, U-384. Very long-range Liberators from Iceland and Northern Ireland begin to narrow the gap; escort carriers join the convoys."
  },
  {
    date: "1943-04-21",
    title: "ONS 5",
    text: "ONS 5 sails from Liverpool on 21 April. From 28 April to 6 May about forty U-boats sink 13 of its ships, but its escorts and support groups sink six or seven of them. By 1 May the air gap has narrowed; in May RCAF Liberators from Newfoundland close it."
  },
  {
    date: "1943-05-07",
    title: "Black May",
    text: "After ONS 5 the losses mount: some forty U-boats are lost in May, to escorts, support groups, escort carriers' aircraft and very long-range Liberators, and on 24 May Dönitz withdraws them from the North Atlantic. The air gap is closed. From October aircraft also fly from the Azores (Lagens), covering the middle of the ocean."
  },
  {
    date: "1944-06-06",
    title: "Inshore, 1944–45",
    text: "U-boats with the schnorchel move to Britain's coastal waters. The French bases are lost in August and September 1944 (Lorient's last boat sails on 5 September), and the fleet works from Norway."
  },
  {
    date: "1945-05-07",
    title: "The last sinkings",
    text: "On the evening of 7 May, U-2336 sinks Sneland I and Avondale Park off May Island in the Firth of Forth, the last merchant ships sunk by a U-boat. The surrender takes effect on 8 May."
  }
];

const A: LonLat[][] = [
  [[-64.4,40.6],[-62.6,40.6],[-62.6,40.8],[-60.4,41.2],[-60.2,41.6],[-59.4,41.8],[-58.4,42.8],[-57.8,44],[-57.8,45.6],[-58.4,46.8],[-59.2,47.6],[-60.8,48.4],[-61.4,48.4],[-61.4,48.6],[-64.4,48.8],[-64.4,48.6],[-66.2,48.4],[-67.8,47.6],[-68.6,46.8],[-69.2,45.6],[-69.2,44],[-68.6,42.8],[-67.6,41.8],[-66.8,41.6],[-66.6,41.2],[-64.4,40.8]],
  [[-6.2,44.6],[-1,44.8],[-1,45],[1.6,45.8],[4.2,48],[5,49.6],[5,51.8],[4.8,51.8],[4.8,52.4],[4.4,52.6],[4,54.2],[6,55.2],[7.4,56.6],[7.4,57],[7.8,57.2],[8,58.4],[8.2,58.4],[7.8,60.6],[6.2,62.2],[4.2,63.2],[1.4,63.8],[1.4,64],[-6.2,64.2],[-6.2,64],[-9.2,63.6],[-9.2,63.4],[-10.4,63.2],[-12.4,62.2],[-13.8,60.8],[-13.8,60.4],[-15.6,58.8],[-16,58],[-16.4,54.4],[-16.2,54.4],[-16.2,53.8],[-15.6,52.6],[-14.4,51.6],[-13.8,49.8],[-12.6,48.6],[-12.6,48.2],[-11.8,47.6],[-11.8,47.2],[-11.4,47.2],[-10.8,46.4],[-8,45],[-6.2,44.8]]
];
const B: LonLat[][] = [
  [[-65.8,37.6],[-61.2,37.6],[-61.2,37.8],[-59.6,38],[-59.2,38.4],[-58.6,38.4],[-57,39.2],[-55.6,40.6],[-54.2,40.6],[-54.2,40.4],[-50,40.6],[-50,40.8],[-48.4,41],[-48,41.4],[-47.4,41.4],[-45.8,42.2],[-43.2,44.6],[-43.2,45],[-42.8,45.2],[-42.4,46],[-42.2,47.4],[-42,47.4],[-42,48.8],[-42.2,48.8],[-42.6,50.6],[-45.6,53.6],[-46,53.6],[-46.4,54.2],[-48,55],[-50.6,55.6],[-50.6,55.8],[-51.6,55.8],[-51.6,56],[-55.8,56.2],[-55.8,56],[-58.6,55.8],[-58.6,55.6],[-61.2,55],[-62.4,54.4],[-62.6,54],[-63,54],[-63.4,53.4],[-63.8,53.4],[-64.2,52.6],[-64.8,52.2],[-64.8,51.8],[-67.8,51.4],[-67.8,51.2],[-69,51],[-70.6,50.2],[-72.8,48.2],[-73.4,47],[-73.4,46.4],[-73.6,46.4],[-73.4,43.2],[-72.8,42],[-72.4,41.8],[-72.4,41.4],[-70,39.2],[-68.4,38.4],[-67.8,38.4],[-67.4,38],[-66.6,38]],
  [[-6.2,43.2],[-2,43.2],[-2,43.4],[-1,43.4],[-1,43.6],[1.2,44],[3.6,45.2],[6,47.4],[6,47.8],[6.4,48],[7,49.2],[7,50],[7.2,50],[7.2,51.8],[6.6,53],[6.6,53.8],[7.6,54.2],[9.6,56],[9.6,56.4],[10,56.6],[10.6,57.8],[10.6,58.6],[10.8,58.6],[10.6,60.6],[10.2,61.4],[8.8,62.8],[8.4,62.8],[8.2,63.2],[7.8,63.2],[7.6,63.6],[6.8,64],[6.2,64],[5.2,64.6],[3.6,64.8],[3.6,65],[2.8,65],[2.8,65.2],[0,65.4],[0,65.6],[-5.4,65.6],[-5.8,67],[-6.8,68],[-37,68],[-37.8,67.4],[-37.8,67],[-38.2,66.8],[-38.6,66],[-38.6,64.2],[-37.8,62.6],[-36,60.8],[-35.6,60.8],[-34.8,60],[-32.4,58.8],[-31.8,58.8],[-30.2,58],[-27.8,57.6],[-27.8,57.4],[-25,57.2],[-25,57],[-18.8,57],[-18.6,57.2],[-18.8,54.8],[-18.6,54.8],[-18.4,53.4],[-18,52.6],[-17.6,52.4],[-17.6,52],[-16.4,51],[-15.8,49.4],[-14.4,48],[-14.4,47.6],[-12.4,45.6],[-11,45],[-10.8,44.6],[-8.2,43.8],[-8.2,43.6],[-6.2,43.4]]
];
const C: LonLat[][] = [
  [[-65.8,37.6],[-61.2,37.6],[-61.2,37.8],[-59.6,38],[-59.2,38.4],[-58.6,38.4],[-57,39.2],[-55.6,40.6],[-54.2,40.6],[-54.2,40.4],[-50,40.6],[-50,40.8],[-48.4,41],[-48,41.4],[-47.4,41.4],[-45.8,42.2],[-43.2,44.6],[-43.2,45],[-42.8,45.2],[-42.4,46],[-42.2,47.4],[-42,47.4],[-42,48.8],[-42.2,48.8],[-42.6,50.6],[-45.6,53.6],[-46,53.6],[-46.4,54.2],[-48,55],[-50.6,55.6],[-50.6,55.8],[-51.6,55.8],[-51.6,56],[-55.8,56.2],[-55.8,56],[-58.6,55.8],[-58.6,55.6],[-61.2,55],[-62.4,54.4],[-62.6,54],[-63,54],[-63.4,53.4],[-63.8,53.4],[-64.2,52.6],[-64.8,52.2],[-64.8,51.8],[-67.8,51.4],[-67.8,51.2],[-69,51],[-70.6,50.2],[-72.8,48.2],[-73.4,47],[-73.4,46.4],[-73.6,46.4],[-73.4,43.2],[-72.8,42],[-72.4,41.8],[-72.4,41.4],[-70,39.2],[-68.4,38.4],[-67.8,38.4],[-67.4,38],[-66.6,38]],
  [[-7.6,42],[-1.2,42.4],[-1.2,42.6],[-0.2,42.6],[-0.2,42.8],[3.4,43.6],[3.8,44],[5.4,44.4],[7.4,45.4],[7.6,45.8],[8.4,46],[8.6,46.4],[10.2,47.2],[11,48.2],[11.4,48.2],[12,48.8],[12,63.2],[9.6,64.6],[7.6,65.2],[8,66],[8,68],[-51.8,68],[-52,67.6],[-51.8,65.8],[-50.2,62.6],[-46.8,59.2],[-46.4,59.2],[-46,58.6],[-45.6,58.6],[-44.2,57.4],[-43.4,57.2],[-43.2,56.8],[-39.6,55],[-39,55],[-38.6,54.6],[-38,54.6],[-37.6,54.2],[-37,54.2],[-37,54],[-36.4,54],[-35.2,53.4],[-34.4,53.4],[-34.4,53.2],[-32.2,52.8],[-32.2,52.6],[-30.2,52.4],[-30.2,52.2],[-26.8,51.8],[-26.4,51],[-25.8,50.6],[-25.8,50.2],[-23.6,48],[-23.2,48],[-22.6,47.2],[-22.2,47.2],[-21.2,46.2],[-20.4,46],[-20.2,45.6],[-17.4,44.2],[-16.8,44.2],[-16.4,43.8],[-13.8,43.2],[-13.2,42.8],[-9.8,42.4],[-9.8,42.2],[-7.6,42.2]]
];
const D: LonLat[][] = [
  [[-57.2,36.4],[-52,36.4],[-52,36.6],[-48.6,37],[-48.6,37.2],[-45.6,38],[-42.8,39.4],[-42.6,39.8],[-41,40.6],[-40.4,41.4],[-40,41.4],[-37.4,44.2],[-37.4,44.6],[-37,44.8],[-37,45.2],[-36.6,45.4],[-35.8,47],[-35.4,49.2],[-35.2,49.2],[-35.2,52],[-35.4,52],[-35.4,52.8],[-35.8,53.6],[-32.2,52.8],[-32.2,52.6],[-26.8,51.8],[-25.6,50],[-23.6,48],[-23.2,48],[-22.6,47.2],[-22.2,47.2],[-21.2,46.2],[-20.4,46],[-20.2,45.6],[-17.4,44.2],[-16.8,44.2],[-16.4,43.8],[-13.8,43.2],[-13.2,42.8],[-9.8,42.4],[-9.8,42.2],[-4.8,42],[-4.8,42.2],[-1.2,42.4],[-1.2,42.6],[-0.2,42.6],[-0.2,42.8],[3.4,43.6],[3.8,44],[5.4,44.4],[7.4,45.4],[7.6,45.8],[8.4,46],[8.6,46.4],[10.2,47.2],[11,48.2],[11.4,48.2],[12,48.8],[12,63.2],[9.6,64.6],[7.6,65.2],[8,66],[8,68],[-51.8,68],[-52,66.8],[-51.8,66.8],[-51.4,64.6],[-49,61.2],[-53,61.4],[-53,61.6],[-58.8,61.4],[-58.8,61.2],[-61.6,61],[-61.6,60.8],[-63.4,60.6],[-64,60.2],[-66,59.8],[-66.4,59.4],[-67,59.4],[-68.6,58.6],[-68.8,58.2],[-70.2,57.6],[-71,56.6],[-71.4,56.6],[-71.6,56],[-72.6,55.2],[-72.8,54.4],[-73.4,53.8],[-73.6,52.6],[-73.8,52.6],[-74,49.6],[-73.8,49.6],[-73.8,48.6],[-73.6,48.6],[-73.6,47.8],[-73.2,47.2],[-73.6,46.4],[-73.6,44],[-73.4,44],[-73.4,43.2],[-72.8,42],[-70.8,39.8],[-70.4,39.8],[-70,39.2],[-68.4,38.4],[-67.8,38.4],[-67.4,38],[-66.6,38],[-65.8,37.6],[-61.8,37.6],[-61.2,37.2],[-58.6,36.8],[-58.6,36.6],[-57.2,36.6]]
];
const E: LonLat[][] = [
  [[-29,29.8],[-25.2,29.8],[-25.2,30],[-24.2,30],[-24.2,30.2],[-22.2,30.6],[-20.2,31.6],[-20,32],[-19.6,32],[-17.6,33.8],[-17.6,34.2],[-16.6,35.2],[-16,36.4],[-16,37],[-15.8,37],[-15.8,37.8],[-15.6,37.8],[-15.8,41.6],[-16.6,43.2],[-17.6,44.4],[-16.4,43.8],[-14.6,43.4],[-14.6,43.2],[-13.2,43],[-13.2,42.8],[-9.8,42.4],[-9.8,42.2],[-4.8,42],[-4.8,42.2],[-1.2,42.4],[-1.2,42.6],[2.2,43.2],[3.8,44],[4.4,44],[4.8,44.4],[5.4,44.4],[7.4,45.4],[7.6,45.8],[8.4,46],[9.2,46.8],[9.6,46.8],[12,48.8],[12,63.2],[9.6,64.6],[7.6,65.2],[8,66],[8,68],[-51.8,68],[-52,66.8],[-51.8,66.8],[-51.4,64.6],[-49,61.2],[-56.2,61.6],[-56.2,61.4],[-58.8,61.4],[-58.8,61.2],[-61.6,61],[-61.6,60.8],[-63.4,60.6],[-63.4,60.4],[-64.8,60.2],[-66.4,59.4],[-67,59.4],[-68.6,58.6],[-68.8,58.2],[-69.6,58],[-71,56.6],[-71.6,56.4],[-71.6,56],[-72.6,55.2],[-72.8,54.4],[-73.4,53.8],[-73.4,53.2],[-73.8,52.6],[-73.8,51.4],[-74,51.4],[-74,49.6],[-73.8,49.6],[-73.8,48.6],[-73.6,48.6],[-73.6,47.8],[-73.2,47.2],[-73.6,46.4],[-73.6,44],[-73.4,44],[-73.4,43.2],[-72.8,42],[-72.4,41.8],[-72.4,41.4],[-70,39.2],[-68.4,38.4],[-67.8,38.4],[-67.4,38],[-66.6,38],[-65.8,37.6],[-61.8,37.6],[-61.2,37.2],[-58.6,36.8],[-58.6,36.6],[-57.2,36.6],[-57.2,36.4],[-52,36.4],[-52,36.6],[-48.6,37],[-48.6,37.2],[-45.6,38],[-42.8,39.4],[-42.6,39.8],[-41,40.6],[-40.4,41.4],[-40,41.4],[-37.4,44.2],[-37.4,44.6],[-37,44.8],[-37,45.2],[-36.6,45.4],[-35.8,47],[-35.4,49.2],[-35.2,49.2],[-35.2,52],[-35.4,52],[-35.4,52.8],[-35.8,53.6],[-32.2,52.8],[-32.2,52.6],[-26.8,51.8],[-26.4,51],[-25.8,50.6],[-25.8,50.2],[-22.6,47.2],[-24.2,47.4],[-24.2,47.6],[-25.8,47.6],[-25.8,47.8],[-28.4,47.8],[-28.4,47.6],[-31,47.4],[-31,47.2],[-31.8,47.2],[-32.8,46.6],[-33.4,46.6],[-34.6,46],[-34.8,45.6],[-35.2,45.6],[-35.6,45],[-36,45],[-37,44],[-38.6,40.8],[-38.4,37],[-37.2,34.6],[-36.4,34],[-36.4,33.6],[-34,31.6],[-32,30.6],[-30,30.2],[-30,30],[-29,30]]
];

const COVER_NOTE =
  "Schematic: the union of range circles round the bases named, not a traced map; ranges are the sources', positions of the bases from Wikipedia.";

const data: NavalData = {
  bbox: { lon0: -80, lon1: 12, lat0: 24, lat1: 68 },
  land: ATLANTIC_LAND,
  labels: [
    { text: "North Atlantic Ocean", at: [-42, 42], kind: "sea" },
    { text: "Norwegian Sea", at: [3, 66], kind: "sea" },
    { text: "North Sea", at: [3.5, 56], kind: "sea" },
    { text: "Bay of Biscay", at: [-6, 45.5], kind: "sea" },
    { text: "Denmark Strait", at: [-28.5, 66.6], kind: "sea" },
    { text: "Greenland", at: [-44, 64.5], kind: "country" },
    { text: "Iceland", at: [-18.5, 64.9], kind: "country" },
    { text: "Newfoundland", at: [-56.5, 48.7], kind: "country" },
    { text: "Great Britain", at: [-1.8, 54.2], kind: "country" },
    { text: "France", at: [2, 46.8], kind: "country" },
    { text: "Norway", at: [9, 61.6], kind: "country" },
    { text: "United States", at: [-78, 37.5], kind: "country" },
    { text: "Canada", at: [-71, 48], kind: "country" }
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  ports: [
    { force: "axis", kind: "naval_base", name: "Wilhelmshaven", at: [8.13, 53.52], source: "uboat.net, U-boat bases: Wilhelmshaven (first patrol 19 August 1939, last 3 May 1945)" },
    { force: "axis", kind: "naval_base", name: "Kiel", at: [10.14, 54.32], source: "uboat.net, U-boat bases: Kiel (first patrol 19 August 1939, last 16 April 1945)" },
    { force: "axis", kind: "naval_base", name: "Bergen", at: [5.3, 60.39], from: "1940-04-21", to: "1945-05-08", source: "uboat.net, U-boat bases: Bergen (first patrol 21 April 1940 by the base list; the base page says from July 1940; 11th Flotilla from May 1942)" },
    { force: "axis", kind: "naval_base", name: "Trondheim", at: [10.4, 63.44], from: "1940-04-19", to: "1945-05-08", source: "uboat.net, U-boat bases: Trondheim (first patrol 19 April 1940; 13th Flotilla and the Dora I bunker from June 1943)" },
    { force: "axis", kind: "naval_base", name: "Lorient (Keroman)", label: "Lorient", at: [-3.37, 47.73], from: "1940-07-07", to: "1944-09-05", source: "uboat.net, U-boat bases: Lorient (U-30 came in on 7 July 1940; the last boat, U-155, left on 5 September 1944)" },
    { force: "axis", kind: "naval_base", name: "Brest", at: [-4.5, 48.38], from: "1940-08-22", to: "1944-09-04", source: "uboat.net, U-boat bases: Brest (U-65 came in on 22 August 1940; the last boat, U-256, left on 4 September 1944)" },
    { force: "axis", kind: "naval_base", name: "St-Nazaire", at: [-2.2, 47.27], from: "1940-09-21", to: "1945-05-08", source: "uboat.net, U-boat bases: St-Nazaire (U-46 came in on 21 September 1940; the garrison held out to 8 May 1945, and the page's last departure date is unclear)" },
    { force: "axis", kind: "naval_base", name: "La Pallice (La Rochelle)", label: "La Pallice", at: [-1.22, 46.16], from: "1941-11-19", to: "1945-04-29", source: "uboat.net, U-boat bases: La Pallice (U-82 the first into the bunker, 19 November 1941; the last departure, U-485, 29 April 1945)" },
    { force: "axis", kind: "naval_base", name: "Bordeaux (BETASOM; from October 1942 also the German 12th Flotilla)", label: "Bordeaux", at: [-0.559, 44.868], from: "1940-09-04", to: "1944-08-25", source: "Wikipedia, BETASOM (Malaspina the first Italian boat in, 4 September 1940); uboat.net, 12th Flotilla (formed October 1942; Bordeaux taken on 25 August 1944)" },
    { force: "allies", name: "Liverpool", at: [-2.99, 53.41], source: "Wikipedia, Western Approaches Command (the convoys' home port and, from February 1941, the command's HQ)" },
    { force: "allies", name: "Halifax", at: [-63.57, 44.65], source: "Arnold Hague convoy database (convoyweb.org.uk): HX 1 sailed from Halifax on 16 September 1939; HX convoys sailed from New York from September 1942" },
    { force: "allies", name: "Sydney, Nova Scotia", label: "Sydney", at: [-60.19, 46.14], from: "1940-08-15", source: "Wikipedia, SC convoys (SC 1 sailed from Sydney on 15 August 1940; later SC convoys sailed from Halifax or New York by season)" },
    { force: "allies", kind: "naval_base", name: "St John's (Newfoundland Escort Force)", label: "St John's", at: [-52.71, 47.56], from: "1941-05-20", source: "Wikipedia, Newfoundland Escort Force (formed 20 May 1941; first convoy operation 2 June 1941)" },
    { force: "allies", kind: "naval_base", name: "Londonderry (HMS Ferret)", label: "Londonderry", at: [-7.312, 54.998], from: "1940-12-09", source: "Wikipedia, HMS Ferret (1940 shore establishment): commissioned 9 December 1940" },
    { force: "allies", kind: "naval_base", name: "Hvalfjörður", at: [-21.667, 64.383], from: "1940-05-10", source: "Wikipedia, Hvalfjörður: British and US base after the occupation of Iceland (British landing 10 May 1940); the date it became an escort base is not sourced" },
    { force: "allies", name: "New York", at: [-74.01, 40.7], source: "Arnold Hague convoy database (convoyweb.org.uk): HX convoys from New York from September 1942; SC 122 and HX 229 sailed from there in March 1943" },
    { force: "allies", kind: "naval_base", name: "Gibraltar", at: [-5.35, 36.14], source: "warsailors.com, Convoy HG 76 (sailed from Gibraltar on 14 December 1941)" }
  ],
  hqs: [
    { force: "allies", unit: "Western Approaches Command", name: "Western Approaches Command, Plymouth", label: "Western Approaches", at: [-4.17, 50.37], from: "1939-09-03", to: "1941-02-06", source: "Wikipedia, Western Approaches Command (at Plymouth under Dunbar-Nasmith from 1939; position of the HQ in Plymouth approximate)" },
    { force: "allies", unit: "Western Approaches Command", name: "Western Approaches Command, Derby House, Liverpool", label: "Western Approaches", at: [-2.9932, 53.4074], from: "1941-02-07", to: "1945-05-08", source: "Wikipedia, Western Approaches Command (Derby House from 7 February 1941; Noble from 17 February 1941, Horton from 19 November 1942)" },
    { force: "axis", unit: "BdU", name: "BdU (Dönitz's U-boat command), Sengwarden near Wilhelmshaven", label: "BdU", at: [8.05, 53.6], from: "1939-09-03", to: "1940-08-31", source: "uboat.net, U-boat bases (BdU at Wilhelmshaven-Sengwarden until the move to Paris on 1 September 1940; the date is from a secondary summary)" },
    { force: "axis", unit: "BdU", name: "BdU, Paris", label: "BdU", at: [2.29, 48.86], from: "1940-09-01", to: "1940-10", source: "uboat.net, U-boat bases: Lorient (BdU in Paris until it moved to Kernevel in November 1940; the building's position in Paris is approximate)" },
    { force: "axis", unit: "BdU", name: "BdU, Kernevel (Villa Kerlilon), Larmor-Plage near Lorient", label: "BdU", at: [-3.38, 47.7], from: "1940-11", to: "1942-03-28", source: "uboat.net, U-boat bases: Lorient (Kernevel from November 1940 to March 1942, when BdU moved back to Paris after the St-Nazaire raid of 28 March; the day is ours)" },
    { force: "axis", unit: "BdU", name: "BdU, Paris", label: "BdU", at: [2.29, 48.86], from: "1942-03-29", to: "1943-01-30", source: "uboat.net, U-boat bases: Lorient (Paris from March 1942); the move to Lager Koralle at Bernau (off this map) is dated 30 January 1943 by some sources and March 1943 (via Berlin) by others: uncertain" }
  ],
  airCover: [
    { force: "allies", from: "1939-09-03", to: "1941-05-19", area: A, source: `1939–41: about 650 km from Coastal Command's bases in Britain and Northern Ireland (its Hudsons swept to about 17°W: Wikipedia, RAF Coastal Command during World War II) and our estimate of 450 km from Nova Scotia. ${COVER_NOTE}` },
    { force: "allies", from: "1941-05-20", to: "1943-02-28", area: B, source: `1941–42: "only about 450 miles from the shore bases" (Roskill, The War at Sea, vol. II, p. 206), from Britain, Iceland and Newfoundland; compare Roskill vol. II, map 20, Air cover on the convoy routes, August 1942. ${COVER_NOTE}` },
    { force: "allies", from: "1943-03-01", to: "1943-04-30", area: C, source: `Spring 1943: very long-range Liberators (20 at the end of March, 41 by mid-April: Roskill vol. II, p. 364) reach about 800 miles from Iceland and Northern Ireland (Roskill vol. II, pp. 205–210); other aircraft about 450 miles. ${COVER_NOTE}` },
    { force: "allies", from: "1943-05-01", to: "1943-10-19", area: D, source: `From May 1943: RCAF very long-range Liberators from Newfoundland close the gap (Wikipedia, Mid-Atlantic gap; Roskill vol. II, p. 373, says it had narrowed by 1 May). ${COVER_NOTE}` },
    { force: "allies", from: "1943-10-20", to: "1945-05-08", area: E, source: `From October 1943: as from May, with patrols from Lagens in the Azores from about 20 October 1943 (Wikipedia, No. 247 Group RAF; the agreement was signed on 17 August). ${COVER_NOTE}` }
  ],
  convoys: [
    {
      name: "SC 7",
      force: "allies",
      route: [[-60.19, 46.14], [-57.5, 45.6], [-52.5, 46], [-40, 54], [-20.5, 57.47], [-17.85, 59.23], [-11, 57.3], [-6, 55.4], [-3.1, 53.45]],
      date: "1940-10-05",
      to: "1940-10-21",
      at: [-11, 57.3],
      escorts: ["sloops Scarborough, Fowey and Leith", "corvettes Bluebell and Heartsease"],
      ships: 35,
      lost: 20,
      text: "Attacked from 16 to 19 October by seven or eight U-boats (U-38, U-46, U-48, U-99, U-100, U-101, U-123, U-124), most ships on the nights of 18 and 19 October; 2 more were damaged. No U-boat was lost.",
      source: "Wikipedia, Convoy SC 7 (35 ships; the Hague database via warsailors.com gives 34); uboat.net convoy battles; positions of the attacks from Wikipedia's List of shipwrecks in October 1940; the waypoints before them are approximate"
    },
    {
      name: "HX 79",
      force: "allies",
      route: [[-63.57, 44.65], [-57, 44.6], [-52.5, 45.5], [-45, 52], [-25, 56], [-17, 56.8], [-6, 55.4], [-3.1, 53.45]],
      date: "1940-10-08",
      to: "1940-10-23",
      at: [-17, 56.8],
      escorts: ["armed merchant cruisers Alaunia and Montclare", "1st Escort Group: destroyers Whitehall and Sturdy, minesweeper Jason, corvettes Hibiscus, Heliotrope, Coreopsis and Arabis, and trawlers"],
      ships: 49,
      lost: 12,
      text: "Attacked on 19 and 20 October by five U-boats (U-38, U-46, U-47, U-48, U-100), the day after SC 7; one or two more ships were damaged. No U-boat was lost.",
      source: "Wikipedia, Convoy HX 79; warsailors.com (Hague: 49 ships); uboat.net convoy battles; attack positions from Wikipedia's List of shipwrecks in October 1940; other waypoints approximate"
    },
    {
      name: "SC 42",
      force: "allies",
      route: [[-60.19, 46.14], [-59.8, 47.3], [-59.6, 48.6], [-57.9, 50.8], [-56.5, 51.5], [-50, 55.5], [-43.9, 59.3], [-40.67, 61.63], [-37.2, 63.23], [-25, 61], [-6, 55.4], [-3.1, 53.45]],
      date: "1941-08-30",
      to: "1941-09-15",
      at: [-40.67, 61.63],
      escorts: ["24th (Canadian) Escort Group: Skeena, Alberni, Kenogami, Orillia", "reinforced by Chambly and Moose Jaw, then the 2nd Escort Group (Douglas, Leamington, Veteran, Skate, Saladin)"],
      ships: 65,
      lost: 16,
      text: "Attacked off Greenland from 9 to 11 September by the Markgraf group of 14 U-boats; 4 more ships were damaged, and two stragglers were among the 16 sunk. U-501 (10 September, by Chambly and Moose Jaw) and U-207 (11 September) were sunk.",
      source: "uboat.net convoy battles: SC 42 (16 sunk, 4 damaged; 64 ships, Hague 65); Wikipedia, Convoy SC 42 (arrival 20 September; Hague 15 September); route by the Strait of Belle Isle approximate"
    },
    {
      name: "HG 76",
      force: "allies",
      route: [[-5.35, 36.14], [-10, 36.5], [-17.25, 38.33], [-19.9, 43.75], [-18, 48], [-6.5, 51.6], [-5, 53.2], [-3.1, 53.45]],
      date: "1941-12-14",
      to: "1941-12-30",
      at: [-19.9, 43.75],
      escorts: ["36th Escort Group under Commander F. J. Walker in Stork, with Deptford and seven corvettes", "a support group with the escort carrier Audacity and the destroyer Stanley"],
      ships: 32,
      lost: 2,
      text: "Ruckinge (19 December) and Annavore (21 December) were sunk; the escorts also lost Audacity and Stanley. Four U-boats were sunk in the fight (U-131, U-434, U-574, U-567), five counting U-127 before it found the convoy.",
      source: "Wikipedia, Convoy HG 76 (positions of the sinkings); warsailors.com (Hague: 32 ships, arrived 30 December); waypoints between them approximate"
    },
    {
      name: "SC 122",
      force: "allies",
      route: [[-73.9, 40.5], [-70, 40.7], [-63, 43.9], [-52, 46.6], [-32.68, 51.92], [-25, 55], [-6, 55.4], [-3.1, 53.45]],
      date: "1943-03-05",
      to: "1943-03-23",
      at: [-32.68, 51.92],
      escorts: ["B5 group: Havelock, Swale, USS Upshur, corvettes Lavender, Pimpernel, Buttercup, Saxifrage and Godetia", "USCGC Ingham from 19 March"],
      ships: 60,
      lost: 9,
      text: "Attacked with HX 229 from 16 to 19 March; 2 more ships were damaged. The number of ships is uncertain: 60 sailed (Wikipedia), of which some turned back; the Hague database counts 51, uboat.net 50.",
      source: "Wikipedia, Convoys HX 229/SC 122; uboat.net, convoy battles SC 122 and ship hit Kingsbury (position); Roskill, The War at Sea, vol. II, map 38; waypoints approximate"
    },
    {
      name: "HX 229",
      force: "allies",
      route: [[-73.9, 40.5], [-70, 40.3], [-63, 43.5], [-52, 45.5], [-34.77, 50.63], [-28.08, 53.58], [-15, 56], [-6, 55.4], [-3.1, 53.45]],
      date: "1943-03-08",
      to: "1943-03-23",
      at: [-28.08, 53.58],
      escorts: ["B4 group: Volunteer, Highlander (from 18 March), Beverley, Mansfield, Witherington, Anemone and Pennywort"],
      ships: 40,
      lost: 13,
      text: "With SC 122, attacked from 16 to 19 March by about forty U-boats; 22 ships were sunk between the two convoys (Roskill: 21) and one U-boat, U-384, was lost. 3 more ships of HX 229 were damaged. The number of ships is uncertain (Hague 38, uboat.net 37).",
      source: "Wikipedia, Convoys HX 229/SC 122 (40 ships, as Roskill); uboat.net, ships hit Elin K and Walter Q. Gresham (positions); Roskill, The War at Sea, vol. II, p. 365 and map 38; waypoints approximate"
    },
    {
      name: "ONS 5",
      force: "allies",
      route: [[-3.1, 53.45], [-6, 55.4], [-20, 61], [-29.18, 61.75], [-38, 58], [-43.9, 54], [-45, 52.5], [-52, 46.5], [-58, 44.6], [-63.57, 44.65]],
      date: "1943-04-21",
      to: "1943-05-12",
      at: [-43.9, 54],
      escorts: ["B7 group under Commander Peter Gretton in Duncan: Vidette, Tay, Sunflower, Snowflake, Loosestrife, Pink", "3rd Support Group (Offa, Penn, Panther, Impulsive) and 1st Support Group (Pelican, Wear, Jed, Spey, Sennen)"],
      ships: 42,
      lost: 13,
      text: "Attacked from 28 April to 6 May; Roskill counts 11 lost in convoy and 2 stragglers. Six or seven U-boats were sunk (U-125, U-192, U-209, U-438, U-531, U-638, and U-630, which Roskill credits to an RCAF Canso).",
      source: "Roskill, The War at Sea, vol. II, p. 374 and table 32; Wikipedia, Convoy ONS 5 (positions); warsailors.com (Hague: 42 ships); waypoints between the attacks approximate"
    }
  ],
  groups: [
    {
      force: "axis",
      name: "Bismarck and Prinz Eugen",
      kind: "battle",
      path: [[5.23, 60.33], [0, 66.5], [-25, 67], [-31.83, 63.33], [-36, 57.5], [-35, 55.5], [-21.9, 49.51], [-16.2, 48.17]],
      date: "1941-05-18",
      to: "1941-05-27",
      at: [-36, 57.5],
      text: "Operation Rheinübung began on 18 May, when the two ships left Gotenhafen; the legs through the Baltic and the Kattegat and along Norway, before they put in to Grimstadfjord near Bergen on 21 May, are not drawn. From there the track runs north and through the Denmark Strait, where Hood was sunk on 24 May. Prinz Eugen parted that evening; contact was lost on 25 May, a Catalina found Bismarck on 26 May, Swordfish from Ark Royal jammed her rudder that night, and she was sunk on 27 May.",
      source: "Roskill, The War at Sea, vol. I, maps 30–33 (The pursuit of the Bismarck); Wikipedia, Operation Rheinübung (sailing on 18 May, Grimstadfjord on 21 May); fixes: Hood action and sinking (Wikipedia), Catalina Z/209 sighting (kbismarck.com); the points between them are approximate"
    },
    {
      force: "axis",
      name: "Paukenschlag, first wave",
      kind: "uboats",
      path: [[-3.37, 47.73], [-15, 46], [-35, 43.5], [-55, 42], [-63.8, 41.85], [-70.83, 40.47], [-75.2, 35.5]],
      date: "1942-01-12",
      to: "1942-02",
      at: [-35, 43.5],
      text: "Long-range Type IX boats sent to the American coast (five in the first wave, among them U-123, which sank Cyclops on 12 January and Norness on 14 January). Their track is schematic: from the French bases to the coast from Nova Scotia to Cape Hatteras.",
      source: "uboat.net, ships hit Cyclops (the first Paukenschlag sinking) and Norness; Wikipedia, Operation Drumbeat (the first wave); track schematic"
    }
  ],
  sinkings: [
    { date: "1939-09-03", at: [-14.083, 56.733], name: "Athenia", force: "allies", text: "British liner, torpedoed by U-30 at 19:40 with 1,418 aboard (1,103 of them passengers); she sank the next morning. 117 died (Wikipedia; uboat.net gives 112).", source: "uboat.net, ships hit: Athenia; Wikipedia, SS Athenia (1922)" },
    { date: "1939-09-17", at: [-14.75, 50.167], name: "HMS Courageous", force: "allies", text: "Aircraft carrier, sunk by U-29 south-west of Ireland; 518 or 519 of the 1,259 aboard died.", source: "uboat.net, ships hit: HMS Courageous (518 dead); Wikipedia, HMS Courageous (519)" },
    { date: "1939-10-14", at: [-2.986, 58.929], name: "HMS Royal Oak", force: "allies", text: "Battleship, sunk at anchor in Scapa Flow by U-47; 835 of the 1,234 aboard died.", source: "Wikipedia, HMS Royal Oak (08): 835 dead, the figure accepted in 2019" },
    { date: "1941-05-24", at: [-31.833, 63.333], name: "HMS Hood", force: "allies", text: "Battlecruiser, sunk by Bismarck in the Battle of the Denmark Strait; 1,415 of the 1,418 aboard died, and three survived.", source: "Wikipedia, HMS Hood and Battle of the Denmark Strait" },
    { date: "1941-05-27", at: [-16.2, 48.167], name: "Bismarck", force: "axis", text: "Battleship, sunk by the guns and torpedoes of the Home Fleet and scuttled by her crew; of over 2,200 aboard, 114 survived.", source: "Wikipedia, Last battle of the battleship Bismarck" },
    { date: "1942-01-12", at: [-63.8, 41.85], name: "Cyclops", force: "allies", text: "British freighter, the first ship sunk in Paukenschlag, by U-123; 88 of the 181 aboard died.", source: "uboat.net, ships hit: Cyclops" },
    { date: "1942-01-14", at: [-70.833, 40.467], name: "Norness", force: "allies", text: "Panamanian tanker, sunk by U-123 about 60 miles off Montauk; 2 of the 41 aboard died.", source: "uboat.net, ships hit: Norness" },
    { date: "1942-03-26", at: [-75.033, 34.917], name: "Dixie Arrow", force: "allies", text: "US tanker, sunk by U-71 off Cape Hatteras; 11 of the 33 aboard died.", source: "uboat.net, ships hit: Dixie Arrow (the attack's position; the wreck lies further west)" },
    { date: "1943-05-12", at: [-25.667, 46.5], name: "U-89", force: "axis", text: "Type VIIC U-boat, sunk north of the Azores near convoy HX 237 by depth charges from a Swordfish of the escort carrier Biter, the destroyer Broadway and the frigate Lagan; all 48 aboard died.", source: "uboat.net, U-89 (position 46.30N 25.40W)" },
    { date: "1943-05-19", at: [-34.317, 54.9], name: "U-954", force: "axis", text: "Type VIIC U-boat, sunk south-east of Cape Farewell near convoy SC 130 by depth charges from the frigate Jed and the sloop Sennen; all 47 aboard died, among them Dönitz's younger son Peter.", source: "uboat.net, U-954 (position 54.54N 34.19W); Wikipedia, German submarine U-954 (Peter Dönitz)" },
    { date: "1943-05-20", at: [-27.817, 55.3], name: "U-258", force: "axis", text: "Type VIIC U-boat, sunk south-east of Cape Farewell by depth charges from a Liberator of 120 Squadron RAF; all 49 aboard died.", source: "uboat.net, U-258 (position 55.18N 27.49W)" },
    { date: "1943-05-23", at: [-29.817, 51.667], name: "U-752", force: "axis", text: "Type VIIC U-boat, sunk by rockets from a Swordfish of 819 Squadron from the escort carrier Archer; 29 died and 17 survived.", source: "uboat.net, U-752 (position 51.40N 29.49W)" },
    { date: "1944-12-24", at: [-1.567, 49.75], name: "Leopoldville", force: "allies", text: "Belgian troopship in convoy WEP-3, carrying American soldiers to France, torpedoed by U-486 about five miles off Cherbourg on Christmas Eve; her master, 55 of her crew and 763 soldiers were lost.", source: "uboat.net, ships hit: Leopoldville (position 49.45N 01.34W) and U-486" },
    { date: "1945-01-21", at: [-5.7, 49.95], name: "U-1199", force: "axis", text: "Schnorchel U-boat working inshore, sunk in the Channel south of Land's End by depth charges from the destroyer Icarus and the corvette Mignonette; 48 died and 1 survived.", source: "uboat.net, U-1199 (position about 49.57N 05.42W)" },
    { date: "1945-04-06", at: [-0.933, 50.55], name: "U-1195", force: "axis", text: "U-boat sunk south of Spithead by depth charges from the destroyer Watchman, the day it sank the troopship Cuba of convoy VWP-116; 32 died and 18 survived.", source: "uboat.net, U-1195 (position 50.33N 00.56W) and its ships hit (Cuba, 6 April 1945)" },
    { date: "1945-05-07", at: [-2.517, 56.167], name: "Sneland I", force: "allies", text: "Norwegian freighter in convoy EN 591, sunk by U-2336 off May Island; 7 of the 29 aboard died.", source: "uboat.net, ships hit: Sneland I" },
    { date: "1945-05-07", at: [-2.533, 56.083], name: "Avondale Park", force: "allies", text: "Canadian freighter, sunk in the same attack, the last merchant ship sunk by a U-boat; 2 of the 38 aboard died.", source: "uboat.net, ships hit: Avondale Park" }
  ]
};

const scene: Scene = {
  id: "battle-of-the-atlantic",
  kind: "naval",
  forces: RECORD.forces,
  sources: [
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill", year: 1954, kind: "official" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill", year: 1956, page: "pp. 205–210, 364–377; maps 20 and 38", kind: "official" },
    { title: "The Army Air Forces in World War II, vol. I", author: "W. F. Craven and J. L. Cate", year: 1948, page: "p. 515", url: "https://www.ibiblio.org/hyperwar/AAF/I/", kind: "official" },
    { title: "uboat.net: ships hit, convoy battles and U-boat bases", author: "Guðmundur Helgason", url: "https://uboat.net/", kind: "web" },
    { title: "Arnold Hague convoy database", url: "http://www.convoyweb.org.uk/", kind: "web" },
    { title: "warsailors.com: convoy reports", url: "https://www.warsailors.com/convoys/", kind: "web" },
    { title: "Wikipedia: Battle of the Atlantic, the convoy articles, Mid-Atlantic gap, Western Approaches Command", url: "https://en.wikipedia.org/wiki/Battle_of_the_Atlantic", kind: "web" }
  ],
  summary:
    "The longest campaign of the war: Germany's U-boats, with surface raiders and aircraft, against the convoys that carried Britain's food, fuel and arms across the Atlantic. The map follows the main convoy battles, the bases each side worked from, and the air cover over the sea, which left a gap in mid-ocean until May 1943.",
  outcome:
    "An Allied victory. After the losses of March 1943, escorts, support groups, escort carriers and very long-range aircraft turned the battle in April and May; in May 1943 some forty U-boats were lost and Dönitz withdrew from the North Atlantic on 24 May. The U-boats fought on to the last day of the war but never again stopped the convoys.",
  aftermath:
    "About 3,500 Allied merchant ships and 175 warships were sunk, and 783 U-boats were lost (Wikipedia, citing White 2008 and Bennett 2007). The convoys kept Britain in the war and carried the armies and supplies for the invasions of 1942–44.",
  civilians:
    "Merchant seamen were civilians, and they died in great numbers: about 36,000 Allied merchant seamen and 36,200 naval personnel were killed, against about 30,000 U-boat men (Wikipedia, Battle of the Atlantic, citing White 2008 and Bennett 2007). The war's first sinking was a passenger liner: of the 1,418 aboard Athenia, 117 died (uboat.net gives 112). On the map, ships sunk are dated markers with their figures; no sinking is shown happening.",
  phases: PHASES,
  data
};

export default scene;
