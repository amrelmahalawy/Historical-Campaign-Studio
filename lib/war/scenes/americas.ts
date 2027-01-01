/*
  The Americas, September 1939 – September 1945 (spec §11, "Operational";
  plan Task 8k): the River Plate, the bases lease, the U-boats' offensive on
  the American seaboard and in the Caribbean, the shelling of the Pacific
  coast, Brazil and Mexico at war.

  Ground: there was no front. The shaded ground is the territory of the
  American states at war with the Axis on each date, from Natural Earth
  1:50m countries (today's borders), as far as the sources read date their
  entry. The states that declared war later are left unshaded, because the
  sources read here do not date their entry. The British, Dutch and French islands of the Caribbean
  are too small to shade. The record's region ends at 130° W, so the war in
  the Aleutians (Dutch Harbor, Attu and Kiska), the only fighting on
  American soil in the north, is told in the aftermath and not drawn.
  U-boat tracks are schematic; ship positions are approximate.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { AMERICAS_LAND } from "./geo/americas";
import * as G from "./geo/k-americas-ground";

const R1 = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const R2 = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const R3A = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const R3B = "Roskill, The War at Sea, vol. III part 2 (HMSO 1961)";
const GUARD = "Conn, Engelman and Fairchild, Guarding the United States and Its Outposts (CMH 1964)";
const FRAME = "Conn and Fairchild, The Framework of Hemisphere Defense (CMH 1960)";
const AAF = "Craven and Cate, The Army Air Forces in World War II, vol. I (1948)";
const NE = "Natural Earth 1:50m countries, today's borders; there was no front line";

const EMPIRE = [G.CANADA, G.BRITISH_GUIANA];
const DECEMBER_41 = [G.CANADA_US, G.BRITISH_GUIANA, G.SURINAM, G.CENTRAL_AMERICA, G.CUBA, G.HISPANIOLA];
const MAY_42 = [...DECEMBER_41, G.MEXICO];
const AUGUST_42 = [...MAY_42, G.BRAZIL];

const data: OperationalData = {
  bbox: { lon0: -130, lon1: -30, lat0: -56, lat1: 70 },
  land: AMERICAS_LAND,
  rivers: [],
  labels: [
    { text: "Pacific Ocean", at: [-108, 2], kind: "sea" },
    { text: "Atlantic Ocean", at: [-50, 30], kind: "sea" },
    { text: "Caribbean", at: [-74, 14.6], kind: "sea" },
    { text: "Gulf of Mexico", at: [-90.5, 25], kind: "sea" },
    { text: "CANADA", at: [-103, 55], kind: "country" },
    { text: "UNITED STATES", at: [-98, 39.5], kind: "country" },
    { text: "MEXICO", at: [-103, 24.5], kind: "country" },
    { text: "BRAZIL", at: [-53, -10], kind: "country" },
    { text: "ARGENTINA", at: [-66, -35], kind: "country" },
    { text: "COLOMBIA", at: [-73, 4], kind: "country" },
  ],
  cities: [
    { name: "Washington", at: [-77.04, 38.9], capital: true },
    { name: "Ottawa", at: [-75.7, 45.42], capital: true },
    { name: "Mexico City", at: [-99.13, 19.43], capital: true },
    { name: "Rio de Janeiro", at: [-43.2, -22.9], capital: true },
    { name: "New York", at: [-74.0, 40.71] },
    { name: "Los Angeles", at: [-118.24, 34.05] },
    { name: "Seattle", at: [-122.33, 47.61] },
    { name: "New Orleans", at: [-90.07, 29.95] },
    { name: "Panama", at: [-79.52, 8.98] },
    { name: "Montevideo", at: [-56.19, -34.9] },
    { name: "Buenos Aires", at: [-58.38, -34.6] },
  ],
  phases: [
    {
      date: "1939-09-30",
      source: `Canada, Newfoundland and British Guiana, at war with Germany in 1939 (British Honduras is shaded with Central America from 1941): ${NE}`,
      front: { allies: EMPIRE, axis: [] },
      moves: [
        { force: "axis", formation: "Admiral Graf Spee", path: [[-30, -24], [-40, -30], [-48, -34], [-52.5, -35.3], [-55.6, -35.3]] },
        { force: "allies", formation: "HMS Exeter from Port Stanley", path: [[-57.0, -51.4], [-54, -45], [-50.5, -37], [-49.5, -34.8]] },
      ],
      battles: [
        { name: "The Clement sunk", at: [-34, -9.2], date: "1939-09-30", text: "The pocket battleship Admiral Graf Spee sinks her first ship, the British steamer Clement, off Pernambuco.", source: `${R1}, pp. 113–115; position approximate` },
        { name: "River Plate", at: [-49, -34.3], date: "1939-12-13", to: "1939-12-17", text: "Commodore Harwood's cruisers Exeter, Ajax and Achilles engage Graf Spee on the morning of 13 December and follow her into Montevideo. On the evening of the 17th her crew blow her up outside the harbour.", source: `${R1}, pp. 117–121; position of the action approximate` },
      ],
    },
    {
      date: "1940-09-02",
      source: `As in 1939: ${NE}. The places leased to the United States in September 1940 are marked as bases`,
      front: { allies: EMPIRE, axis: [] },
      moves: [],
      battles: [
        { name: "Alcantara and Thor", at: [-33.12, -24.65], date: "1940-07-28", text: "The armed merchant cruiser Alcantara fights the disguised raider Thor west of Trinidade. Both ships are hit, and the raider gets away.", source: `${R1}, p. 285 (24° 39′ S, 33° 07′ W)` },
      ],
    },
    {
      date: "1941-12-11",
      source: `The United States, with Cuba, Haiti, the Dominican Republic and the six republics of Central America, which declared war at once (${FRAME}, p. 331); Surinam, Dutch, with American troops. ${NE}`,
      front: { allies: DECEMBER_41, axis: [] },
      moves: [
        { force: "axis", formation: "First wave of U-boats", path: [[-34, 47], [-48, 44], [-62, 41], [-73, 36.6]] },
      ],
      battles: [
        { name: "Tankers off California", at: [-124.8, 40.4], date: "1941-12-18", to: "1941-12-24", text: "Nine Japanese submarines take up stations from Cape Flattery to San Diego about 17 December. Four of them attack shipping, sinking two tankers and damaging a freighter; a plan to shell the coast on Christmas Eve is cancelled.", source: `${GUARD}, pp. 86–87; the days and position are approximate` },
        { name: "Off Cape Hatteras", at: [-75.0, 35.2], date: "1942-01-18", to: "1942-01-19", text: "In one night U-123 sinks three ships and damages a fourth off a coast with its lights still burning. Forty-four ships are lost off North America in January and February.", source: `${R2}, p. 95; position approximate` },
      ],
    },
    {
      date: "1942-02-16",
      source: `As in December 1941 (${FRAME}, p. 331). ${NE}`,
      front: { allies: DECEMBER_41, axis: [] },
      moves: [
        { force: "axis", formation: "U-boats to the Caribbean", path: [[-38, 28], [-50, 21], [-60, 15.4], [-68, 13.4]] },
        { force: "allies", formation: "US troops to Aruba and Curaçao", path: [[-89.6, 28.6], [-85.5, 22.6], [-79, 17], [-71, 13]] },
      ],
      battles: [
        { name: "Aruba", at: [-69.9, 12.43], date: "1942-02-16", kind: "raid", text: "Before dawn a U-boat torpedoes tankers in San Nicolas harbour and fires a few shells at the oil refinery; five tankers are sunk that morning in the area. In two weeks three boats sink twenty-one ships.", source: `${GUARD}, pp. 423–424` },
        { name: "Ellwood, California", at: [-119.92, 34.43], date: "1942-02-23", kind: "raid", text: "A Japanese submarine fires some thirteen shells at oil installations north of Santa Barbara. The next night anti-aircraft guns at Los Angeles open fire on objects never identified.", source: `${AAF}, pp. 282–284; ${GUARD}, pp. 87–88` },
        { name: "Curaçao", at: [-68.95, 12.2], date: "1942-04-18", kind: "raid", text: "A U-boat shells the oil storage tanks.", source: `${R2}, p. 103` },
      ],
    },
    {
      date: "1942-06-01",
      source: `The same with Mexico, at war from May 1942 after the sinking of two of its tankers (${FRAME}, p. 348). ${NE}`,
      front: { allies: MAY_42, axis: [] },
      moves: [
        { force: "axis", formation: "Japanese submarines I-25 and I-26", path: [[-130, 51.5], [-128, 49.6], [-125.6, 47.4], [-124.7, 46.2]] },
      ],
      battles: [
        { name: "St Lawrence", at: [-65, 49.4], date: "1942-05-12", text: "A U-boat enters the estuary and sinks two ships.", source: `${R2}, p. 105; position approximate` },
        { name: "Estevan Point", at: [-126.54, 49.38], date: "1942-06-20", kind: "raid", text: "A Japanese submarine shells the radio compass station on Vancouver Island, after torpedoing a Canadian lumber schooner off Cape Flattery.", source: `${GUARD}, p. 92` },
        { name: "Fort Stevens", at: [-123.96, 46.2], date: "1942-06-21", to: "1942-06-22", kind: "raid", text: "Between six and nine shells are fired at the coast defences at the mouth of the Columbia River. They do no damage.", source: `${GUARD}, p. 92` },
      ],
    },
    {
      date: "1942-08-22",
      source: `The same with Brazil, which declared war on Germany and Italy on 22 August 1942 (${FRAME}, p. 324; ${R2}, p. 202). ${NE}`,
      front: { allies: AUGUST_42, axis: [] },
      moves: [
        { force: "axis", formation: "U-boats to the Brazilian coast", path: [[-30, 4], [-31.5, -3], [-34, -9], [-37, -12.5]] },
        { force: "allies", formation: "South Atlantic air route", path: [[-80, 26], [-66, 18.4], [-56, 6], [-48.5, -1.4], [-35.2, -5.8]] },
      ],
      battles: [
        { name: "Brazilian ships sunk", at: [-37.3, -11.4], date: "1942-08-14", to: "1942-08-17", text: "Five Brazilian vessels are sunk in four days off the coast, among them a troopship lost with many lives. Brazil declares war on the 22nd.", source: `${FRAME}, p. 324; one marker for five ships, its position approximate` },
        { name: "Brookings, Oregon", at: [-124.1, 42.07], date: "1942-09-09", kind: "air", text: "A small aircraft from the submarine I-25 drops an incendiary bomb on a forested mountain, in reprisal for the American raid on Tokyo. In October the submarine sinks two tankers off the coast, the last such attack there.", source: `${GUARD}, p. 93` },
      ],
    },
    {
      date: "1943-07-31",
      source: `As in August 1942: the sources read date no later entry into the war. ${NE}`,
      front: { allies: AUGUST_42, axis: [] },
      moves: [
        { force: "axis", formation: "U-boats sent to distant waters", path: [[-30, 14], [-34, 5], [-37, -2], [-37.8, -12]] },
      ],
      battles: [
        { name: "U-boats beaten off Brazil", at: [-36.6, -9.8], date: "1943-07-01", to: "1943-08-31", text: "After successes against ships sailing alone in July, the U-boats off Brazil and in the West Indies lose heavily to aircraft based ashore. In August only two ships are sunk along the whole coast of both Americas.", source: `${R3A}, pp. 31–32; a marker for the whole coast` },
      ],
    },
    {
      date: "1945-05-08",
      source: `As in August 1942: the sources read date no later entry into the war. ${NE}`,
      front: { allies: AUGUST_42, axis: [] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "allies", name: "US Army Forces South Atlantic", label: "USAFSA", at: [-34.9, -8.05], from: "1942-12-01", to: "1945-05-08", source: `${FRAME}, pp. 324–327 (at Recife, officially from 24 November, in fact from early December 1942; the end date is this map's last phase)` },
  ],
  bases: [
    { force: "allies", kind: "port", name: "Halifax", label: "Halifax", at: [-63.57, 44.66], source: `${R2}, pp. 95, 100` },
    { force: "allies", kind: "port", name: "Port Stanley, Falkland Islands", label: "Port Stanley", at: [-57.83, -51.68], source: `${R1}, p. 117` },
    { force: "allies", kind: "port", name: "Argentia, Newfoundland (US base from 1941)", label: "Argentia", at: [-53.98, 47.3], from: "1941", to: "1945-09", source: `${GUARD}, pp. 354–355 (leased by the agreement of 2 September 1940; the year of first use is approximate)` },
    { force: "allies", kind: "airfield", name: "Bermuda (US base from 1941)", label: "Bermuda", at: [-64.68, 32.36], from: "1941", to: "1945-09", source: `${GUARD}, pp. 354–355, 538 (the year of first use is approximate)` },
    { force: "allies", kind: "port", name: "Trinidad (US base from 1941)", label: "Trinidad", at: [-61.6, 10.65], from: "1941", to: "1945-09", source: `${GUARD}, pp. 338, 354–355; ${R2}, p. 97` },
    { force: "allies", kind: "depot", name: "Aruba oil refinery", label: "Aruba", at: [-69.9, 12.45], from: "1940-05", to: "1945-09", source: `${GUARD}, pp. 328, 415 (French, then British, and from 11 February 1942 American troops)` },
    { force: "allies", kind: "airfield", name: "Natal (Parnamirim Field)", label: "Natal", at: [-35.25, -5.9], from: "1941-12-19", to: "1945-09", source: `${FRAME}, pp. 303–307, 325` },
  ],
  civilians: [
    { kind: "evacuation", name: "Japanese Americans removed", at: [-120.5, 37.2], date: "1942-03-21", to: "1942-10-31", text: "The US Army removes more than 110,000 people of Japanese descent, citizens and aliens, from the west coast to guarded camps inland. Canada removes 21,000, three-quarters of them born there. The official history finds little evidence from the time that military necessity required it.", source: `${GUARD}, pp. 137–148. The end month is that of the Canadian removals; the marker stands for the whole coast` },
  ],
};

const scene: Scene = {
  id: "americas",
  kind: "operational",
  forces: recordById("americas")!.forces,
  sources: [
    { title: "Guarding the United States and Its Outposts (US Army in World War II)", author: "Stetson Conn, Rose C. Engelman and Byron Fairchild (CMH)", year: 1964, page: "chapters IV, V, X–XIV, XVI", url: "https://www.ibiblio.org/hyperwar/USA/USA-WH-Guard/", kind: "official" },
    { title: "The Framework of Hemisphere Defense (US Army in World War II)", author: "Stetson Conn and Byron Fairchild (CMH)", year: 1960, page: "chapters XII–XIII", url: "https://www.ibiblio.org/hyperwar/USA/USA-WH-Frame/", kind: "official" },
    { title: "The Army Air Forces in World War II, vol. I", author: "W. F. Craven and J. L. Cate (eds)", year: 1948, page: "pp. 277–286, 514–540", url: "https://www.ibiblio.org/hyperwar/AAF/I/", kind: "official" },
    { title: "The War at Sea 1939–1945, vols. I, II and III", author: "S. W. Roskill (HMSO)", year: 1954, page: "I pp. 113–121, 283–285; II pp. 94–106, 202–203; III part 1 pp. 31–44; III part 2 pp. 174–197", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
  ],
  summary:
    "The war came to the Americas by sea. The Graf Spee was cornered at Montevideo in December 1939. Once the United States was at war, U-boats sank ships by the hundred within sight of the American coast and in the Caribbean, where most of the Allies' oil was loaded. Japanese submarines shelled a few points on the Pacific coast. Mexico and Brazil were brought into the war by the loss of their ships, and Brazil's airfields became the bridge to Africa.",
  outcome:
    "Coastal convoys, begun off the United States in the spring of 1942 and extended to the Caribbean and Brazil, ended the U-boats' easy successes, and by August 1943 only two ships a month were being lost along the whole coast of both continents (Roskill, vol. II, pp. 100–105, 202; vol. III part 1, p. 32).",
  aftermath:
    "Mexico and Brazil fought on overseas; a Brazilian expeditionary force was formed from August 1943 (Framework, p. 329). Outside this map, Japan bombed Dutch Harbor in the Aleutians in June 1942 and held Attu and Kiska. American troops retook Attu in May 1943, at a cost second only to Iwo Jima's in proportion to the garrison destroyed (Guarding, pp. 277–295); the record's area stops at 130° W, so that campaign is not drawn here.",
  civilians:
    "The American and Canadian governments forced their own people of Japanese descent from the Pacific coast: more than 110,000 in the United States, about two-thirds of them citizens, and 21,000 in Canada (Guarding, pp. 115–116, 137–148). Merchant crews and passengers died in the ships sunk off both coasts; five Brazilian vessels, one of them a troopship, went down with heavy loss of life within four days in August 1942 (Framework, p. 324).",
  phases: [
    { date: "1939-09-30", title: "The Graf Spee", text: "The pocket battleship Admiral Graf Spee sinks the Clement off Pernambuco on 30 September. After a cruise through the South Atlantic she comes back to the American side, and three cruisers find her on 13 December. She takes shelter at Montevideo and is destroyed by her own crew four days later (Roskill, vol. I, pp. 113–121)." },
    { date: "1940-09-02", title: "Bases for destroyers", text: "By the agreement of 2 September 1940 the United States gets sites for bases from Newfoundland to British Guiana, and Britain gets fifty old destroyers. German disguised raiders pass along the South American routes (Guarding, pp. 354–355; Roskill, vol. I, pp. 283–285, 347)." },
    { date: "1941-12-11", title: "War reaches the American coast", text: "Germany declares war on the United States on 11 December and orders U-boats to its coast the next day. Cuba, Haiti, the Dominican Republic and the Central American republics declare war at once. In mid-January the sinkings begin (Framework, p. 331; Roskill, vol. II, pp. 94–96)." },
    { date: "1942-02-16", title: "The Caribbean", text: "U-boats strike at the oil trade. In February and March they sink forty-two ships in the Caribbean area. American troops have just reached Aruba and Curaçao. On the Pacific coast a submarine shells Ellwood (Guarding, pp. 415, 423–424; Craven and Cate, vol. I, pp. 282–284, 518)." },
    { date: "1942-06-01", title: "The worst months", text: "Mexico enters the war in May. U-boats move from the convoyed east coast to the Gulf of Mexico and the Caribbean, where eight of them sink thirty-five ships in May alone. In June Japanese submarines shell Vancouver Island and Fort Stevens (Framework, p. 348; Guarding, pp. 92, 424)." },
    { date: "1942-08-22", title: "Brazil at war", text: "The sinking of five Brazilian vessels in four days brings Brazil into the war on 22 August. Its ports and airfields extend the convoys and the air route to Africa southward (Framework, pp. 303–325; Roskill, vol. II, pp. 202–203)." },
    { date: "1943-07-31", title: "The U-boats lose the distant waters", text: "U-boats sent to Brazil and the West Indies in July 1943 do well at first and then lose heavily to aircraft. After that only single boats come (Roskill, vol. III part 1, pp. 31–44)." },
    { date: "1945-05-08", title: "The end", text: "A few U-boats go on working off Halifax and in the Gulf of St Lawrence in the last winter (Roskill, vol. III part 2, p. 197). Germany surrenders in May 1945 and Japan in the summer." },
  ],
  data,
};

export default scene;
