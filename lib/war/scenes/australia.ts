/*
  Australia, 1940 – 1945 (spec §11, "Operational"; plan Task 8k): German
  mines and raiders, the Japanese air raids on the north from 19 February
  1942, the midget submarines in Sydney Harbour, the sinking of the hospital
  ship Centaur, and the U-boat that came last.

  Ground: no enemy held any part of Australia, so there was no front. The
  shading shows who held the land on each side of the Timor and Arafura
  Seas: Australia with its territory of Papua, and the Netherlands East
  Indies until Japan took them. Borders from Natural Earth 1:50m countries
  (today's). The islands east of Bali other than Timor passed to Japan
  between March and May 1942; the sources read give no day for each, so they
  change together on the later map. New Guinea and the Solomons have records
  of their own: their fighting is not repeated here. Portuguese Timor, in
  a neutral state's hands, is left unshaded until Japan holds it.

  The Australian official histories were not found on a site open to this
  work, so the German mines, the submarines off the east coast and the count
  of the dead at Darwin, Broome and on the Centaur rest on Wikipedia, and
  are marked so.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { AUSTRALIA_LAND } from "./geo/australia";
import { AUSTRALIA, PAPUA, SUNDA, SUNDA_TIMOR } from "./geo/k-australia-ground";

const R1 = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const R2 = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const R3A = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const R3B = "Roskill, The War at Sea, vol. III part 2 (HMSO 1961)";
const AAF = "Craven and Cate, The Army Air Forces in World War II, vol. I (1948)";
const AXIS = "Wikipedia, 'Axis naval activity in Australian waters'";
const NE = "Natural Earth 1:50m countries, today's borders; there was no front line";

/** West of the Torres Strait and south of New Guinea: the islands without the New Guinea rings. */
const islands = (rings: typeof SUNDA) => rings.filter((r) => r.every(([lon]) => lon < 130));
const BALI = 115.1;
const isTimor = (r: (typeof SUNDA)[number]) => r.some(([lon, lat]) => lon > 123.5 && lat < -9.6);
const isBali = (r: (typeof SUNDA)[number]) => r.some(([lon]) => Math.abs(lon - BALI) < 0.1) && r.every(([lon]) => lon < 116);

const HOME = [...AUSTRALIA, ...PAPUA];
const DUTCH = islands(SUNDA);
const DUTCH_MARCH = DUTCH.filter((r) => !isTimor(r) && !isBali(r));
const JAPAN_ALL = islands(SUNDA_TIMOR);
const JAPAN_MARCH = JAPAN_ALL.filter((r) => isTimor(r) || isBali(r));

const data: OperationalData = {
  bbox: { lon0: 110, lon1: 160, lat0: -45, lat1: -8 },
  land: AUSTRALIA_LAND,
  rivers: [],
  labels: [
    { text: "Indian Ocean", at: [115.5, -17.2], kind: "sea" },
    { text: "Timor Sea", at: [126.5, -11.8], kind: "sea" },
    { text: "Arafura Sea", at: [135.5, -9.6], kind: "sea" },
    { text: "Coral Sea", at: [153.2, -16.5], kind: "sea" },
    { text: "Tasman Sea", at: [155.8, -37.5], kind: "sea" },
    { text: "Great Australian Bight", at: [130.0, -34.5], kind: "sea" },
    { text: "AUSTRALIA", at: [134.0, -25.5], kind: "country" },
    { text: "Timor", at: [124.9, -9.3], kind: "region" },
    { text: "Papua", at: [148.0, -9.3], kind: "region" },
    { text: "Tasmania", at: [146.6, -42.1], kind: "region" },
  ],
  cities: [
    { name: "Canberra", at: [149.13, -35.28], capital: true },
    { name: "Darwin", at: [130.84, -12.46] },
    { name: "Broome", at: [122.24, -17.96] },
    { name: "Perth", at: [115.86, -31.95] },
    { name: "Adelaide", at: [138.6, -34.93] },
    { name: "Melbourne", at: [144.96, -37.81] },
    { name: "Hobart", at: [147.33, -42.88] },
    { name: "Sydney", at: [151.21, -33.87] },
    { name: "Newcastle", at: [151.78, -32.93] },
    { name: "Brisbane", at: [153.03, -27.47] },
    { name: "Townsville", at: [146.82, -19.26] },
    { name: "Port Moresby", at: [147.15, -9.44] },
  ],
  phases: [
    {
      date: "1940-10-28",
      source: `Australia and Papua, and the Netherlands East Indies, all at war with Germany: ${NE}`,
      front: { allies: [...HOME, ...DUTCH], axis: [] },
      moves: [
        { force: "axis", formation: "Pinguin", path: [[110, -34], [118, -38.5], [130, -39.5], [138.2, -36.9]] },
        { force: "axis", formation: "Passat (minelayer)", path: [[130, -42], [143, -44.5], [149.6, -42.6], [150.6, -38.6], [152.6, -33.6]] },
      ],
      battles: [
        { name: "Mines off Sydney and Newcastle", at: [152.2, -33.4], date: "1940-10-28", text: "The raider Pinguin and a captured tanker, the Passat, lay mines off six stretches of the coast, from Newcastle to the Spencer Gulf, between 28 October and early November.", source: `${AXIS} (days and places); ${R1}, p. 286 (the two ships and the operation). Position approximate` },
        { name: "Mines in Bass Strait", at: [146.6, -39.5], date: "1940-10-29", to: "1940-10-31", text: "Passat mines both ends of Bass Strait. Ships are sunk there in the following weeks.", source: `${AXIS}; ${R1}, p. 286. Position approximate` },
      ],
    },
    {
      date: "1941-11-19",
      source: `As in 1940: ${NE}`,
      front: { allies: [...HOME, ...DUTCH], axis: [] },
      moves: [
        { force: "allies", formation: "HMAS Sydney", path: [[110.6, -20.5], [110.8, -23.5], [111.0, -26.3]] },
      ],
      battles: [
        { name: "Sydney and Kormoran", at: [111.0, -26.57], date: "1941-11-19", text: "The cruiser HMAS Sydney challenges a merchant ship that turns out to be the German raider Kormoran. Both are lost. None of Sydney's company survives; 315 Germans are saved.", source: `${R1}, pp. 547–549 (26° 34′ S 111° 00′ E)` },
      ],
    },
    {
      date: "1942-02-19",
      source: `As in 1941, on the day before the landings on Timor and with the Japanese only just ashore on Bali (${AAF}, pp. 392–394): ${NE}`,
      front: { allies: [...HOME, ...DUTCH], axis: [] },
      moves: [
        { force: "axis", formation: "Aircraft from four carriers", path: [[129.4, -8.3], [129.9, -10.2], [130.7, -12.1]] },
      ],
      battles: [
        { name: "Darwin", at: [130.84, -12.46], date: "1942-02-19", kind: "air", text: "Two raids in one morning, the first from four carriers and the second by bombers from shore bases, wreck the harbour and the airfield. Eleven or twelve ships are sunk, the US destroyer Peary among them, and the hospital ship Manunda is hit.", source: `${R2}, p. 12; ${AAF}, pp. 393–394; Wikipedia, 'Bombing of Darwin' (Manunda)` },
      ],
    },
    {
      date: "1942-03-03",
      source: `Timor and Bali Japanese from 19–20 February 1942 (${AAF}, pp. 392–394; ${R2}, p. 10); the islands between them are shown as before because no day was found for them. ${NE}`,
      front: { allies: [...HOME, ...DUTCH_MARCH], axis: JAPAN_MARCH },
      moves: [
        { force: "axis", formation: "Fighters from Timor", path: [[123.7, -10.4], [123.1, -13.6], [122.4, -17.5]] },
      ],
      battles: [
        { name: "Broome", at: [122.24, -17.96], date: "1942-03-03", kind: "air", text: "Japanese fighters catch flying boats full of refugees from Java on the water and aircraft on the airfield. They destroy every one, and people drown or burn beside them.", source: `${AAF}, pp. 399–400; Wikipedia, 'Attack on Broome'` },
        { name: "MacArthur lands", at: [131.02, -13.06], date: "1942-03-17", kind: "occupation", text: "General MacArthur, out of the Philippines, lands at Batchelor Field while Darwin is under attack.", source: `${AAF}, pp. 407–408 (the day is the one in general use; the page gives mid-March)` },
      ],
    },
    {
      date: "1942-05-31",
      source: `The Netherlands islands in the area and Portuguese Timor Japanese: the end of the campaign in the Indies in March 1942 (${R2}, pp. 10–18) and the months after, the day for each small island not found. ${NE}`,
      front: { allies: HOME, axis: JAPAN_ALL },
      moves: [
        { force: "axis", formation: "Five submarines, three with midgets", path: [[160, -24], [157, -30.5], [152.2, -34]] },
        { force: "axis", formation: "Bombers from Timor", path: [[124.4, -9.9], [127, -10.9], [130.3, -12.2]] },
      ],
      battles: [
        { name: "Sydney Harbour", at: [151.24, -33.85], date: "1942-05-31", to: "1942-06-01", kind: "raid", text: "Three midget submarines enter the harbour by night. A torpedo meant for the cruiser USS Chicago sinks the depot ship Kuttabul, and twenty-one sailors die. None of the midgets returns.", source: `${R2}, p. 192; Wikipedia, 'Attack on Sydney Harbour' (names and the dead)` },
        { name: "Sydney and Newcastle shelled", at: [151.9, -33.1], date: "1942-06-08", kind: "raid", text: "Two of the submarines fire on the two cities at night and do little damage.", source: `${AXIS}; one marker between the two cities` },
        { name: "Darwin defended", at: [130.6, -12.2], date: "1942-07-30", kind: "air", text: "Twenty-seven American P-40s meet a Japanese raid. The raids on Darwin went on until 12 November 1943, sixty-four in all by the Australian War Memorial's count.", source: "Craven and Cate, The Army Air Forces in World War II, vol. IV (1950), p. 24; Wikipedia, 'Attacks on Australia during World War II' (the number of raids and the last day)" },
      ],
    },
    {
      date: "1943-05-14",
      source: `As in 1942: ${NE}`,
      front: { allies: HOME, axis: JAPAN_ALL },
      moves: [
        { force: "axis", formation: "Submarine I-177", path: [[159, -20], [156.6, -24.5], [154.3, -27]] },
      ],
      battles: [
        { name: "Hospital ship Centaur", at: [154.0, -27.28], date: "1943-05-14", text: "A Japanese submarine torpedoes the Australian hospital ship Centaur at 4.10 in the morning. She was marked and lit as one. Of 332 people on board, 268 die.", source: "Wikipedia, 'AHS Centaur'; position approximate, about 24 nautical miles ENE of Point Lookout" },
      ],
    },
    {
      date: "1944-12-25",
      source: `As in 1942; Japan held these islands to its surrender: ${NE}`,
      front: { allies: HOME, axis: JAPAN_ALL },
      moves: [
        { force: "axis", formation: "U-862", path: [[110, -36], [125, -38.5], [138, -39.2], [146, -44.6], [150.9, -41], [151.2, -37.4]] },
      ],
      battles: [
        { name: "Robert J. Walker sunk", at: [150.9, -36.6], date: "1944-12-25", text: "The German U-862, sent from the Indies, sinks an American steamer off New South Wales. She sinks one more ship, in the Indian Ocean, on her way back.", source: `${AXIS}; ${R3B}, pp. 205–206 (U-862 and her two sinkings). Position approximate` },
      ],
    },
  ],
  hqs: [],
  bases: [
    { force: "allies", kind: "airfield", name: "Darwin", label: "Darwin", at: [130.88, -12.41], from: "1941-11-19", to: "1945", source: `${AAF}, pp. 393–394, 408–416` },
    { force: "allies", kind: "airfield", name: "Horn Island", label: "Horn Island", at: [142.29, -10.59], from: "1942-03", to: "1945", source: `${AAF}, p. 416 (the end date is this map's)` },
    { force: "allies", kind: "airfield", name: "Townsville", label: "Townsville", at: [146.77, -19.25], from: "1942-02-18", to: "1945", source: `${AAF}, pp. 411–413 (the end date is this map's)` },
    { force: "allies", kind: "port", name: "Fremantle (Allied submarines)", label: "Fremantle", at: [115.74, -32.05], from: "1942-03", to: "1945", source: `${R3B}, p. 230 (the first month is approximate)` },
    { force: "allies", kind: "port", name: "Brisbane (Allied submarines)", label: "Brisbane", at: [153.15, -27.38], from: "1942-05", to: "1945", source: `${R3B}, p. 230 (the first month is approximate)` },
    { force: "allies", kind: "port", name: "Exmouth Gulf", label: "Exmouth Gulf", at: [114.2, -22.1], from: "1943-05-14", to: "1945", source: `${R3A}, pp. 227, 356 (used by the Krait in September 1943 and the Eastern Fleet in May 1944; shown for the phase in which the first falls)` },
    { force: "axis", kind: "airfield", name: "Koepang, Timor", label: "Koepang", at: [123.67, -10.17], from: "1942-03-03", to: "1945-08-15", source: `${AAF}, pp. 408, 414` },
  ],
  civilians: [
    { kind: "bombed", name: "Darwin, 19 February 1942", at: [131.0, -12.6], date: "1942-02-19", to: "1942-03-02", text: "At least 236 people were killed, sailors, dock workers and townspeople, and between 300 and 400 wounded. Many of those left fled south.", source: `Wikipedia, 'Bombing of Darwin'; ${AAF}, p. 394 (the town partly evacuated)` },
    { kind: "refugees", name: "Refugees at Broome", at: [122.6, -18.1], date: "1942-03-03", to: "1942-03-31", text: "At least 88 people were killed, many of them Dutch refugees, women and children among them, in the flying boats that had just brought them from Java.", source: `Wikipedia, 'Attack on Broome'; ${AAF}, pp. 399–400 (at least forty-five Dutch civilians and twenty American airmen). The end date is approximate` },
  ],
};

const scene: Scene = {
  id: "australia",
  kind: "operational",
  forces: recordById("australia")!.forces,
  sources: [
    { title: "The Army Air Forces in World War II, vol. I", author: "W. F. Craven and J. L. Cate (eds)", year: 1948, page: "pp. 390–428", url: "https://www.ibiblio.org/hyperwar/AAF/I/", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill (HMSO)", year: 1954, page: "pp. 286, 547–549", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill (HMSO)", year: 1956, page: "pp. 10–18, 192", url: "https://archive.org/details/war-at-sea-1939-1945-vol-2", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III parts 1 and 2", author: "S. W. Roskill (HMSO)", year: 1961, page: "part 1 pp. 227, 356; part 2 pp. 205–206, 230", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-2", kind: "official" },
    { title: "Axis naval activity in Australian waters; Bombing of Darwin; Attack on Broome; Attack on Sydney Harbour; AHS Centaur", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Axis_naval_activity_in_Australian_waters", kind: "web" },
  ],
  summary:
    "The war reached Australia first as mines laid by a German raider in 1940. On 19 February 1942 Japanese aircraft wrecked Darwin, and raids on the north went on for twenty-one months. Submarines worked off the east coast, entered Sydney Harbour and sank the hospital ship Centaur. The country was never invaded; it became the base from which the Allies fought back.",
  outcome:
    "Japan took the islands to the north but did not land in Australia. The raids tied down aircraft and drove shipping from Darwin, and the submarines' sinkings forced convoys on the coastal trade, but neither stopped the build-up of Allied forces in the country (Craven and Cate, vol. I, pp. 408–416; Wikipedia, 'Axis naval activity in Australian waters').",
  aftermath:
    "From Australian bases the campaigns in New Guinea and the Solomons went forward, which have their own records. American, British and Dutch submarines worked from Fremantle and Brisbane until nearly the end of the war (Roskill, vol. III part 2, p. 230).",
  civilians:
    "At least 236 people died at Darwin on 19 February 1942, and at least 88 at Broome on 3 March, many of them refugees from Java. Of the 332 aboard the marked hospital ship Centaur, sunk on 14 May 1943, 268 died, medical staff and crew among them (Wikipedia, 'Bombing of Darwin', 'Attack on Broome', 'AHS Centaur'). Merchant seamen and fishermen were killed by mines and submarines from 1940 to 1945.",
  phases: [
    { date: "1940-10-28", title: "German mines", text: "The raider Pinguin turns a captured Norwegian tanker into a minelayer, and the two ships mine the approaches to Sydney, Newcastle, Hobart, Adelaide and Bass Strait (Roskill, vol. I, p. 286; Wikipedia, 'Axis naval activity in Australian waters')." },
    { date: "1941-11-19", title: "The loss of HMAS Sydney", text: "Off Western Australia the cruiser Sydney and the raider Kormoran destroy each other. It is the heaviest loss of the Australian navy (Roskill, vol. I, pp. 547–549)." },
    { date: "1942-02-19", title: "The bombing of Darwin", text: "Four Japanese carriers, which had already struck Pearl Harbor, send their aircraft against the one Allied base on the north coast, to cover the landings on Timor. Bombers from shore bases follow two hours later (Roskill, vol. II, p. 12; Craven and Cate, vol. I, pp. 393–394)." },
    { date: "1942-03-03", title: "Broome", text: "With Timor in Japanese hands, fighters can reach the north-west. At Broome they destroy the aircraft bringing people out of Java. In the middle of March MacArthur arrives and American fighters are sent to Darwin (Craven and Cate, vol. I, pp. 399–416)." },
    { date: "1942-05-31", title: "Submarines on the east coast", text: "Midget submarines enter Sydney Harbour on the night of 31 May. The submarines that carried them then attack coastal shipping and shell Sydney and Newcastle. Darwin is raided again and again (Roskill, vol. II, p. 192; Wikipedia, 'Axis naval activity in Australian waters')." },
    { date: "1943-05-14", title: "The Centaur", text: "In the first half of 1943 Japanese submarines sink nine ships off the east coast. On 14 May one of them sinks the hospital ship Centaur. The offensive ends in June, and the last raid on Darwin comes on 12 November (Wikipedia, 'Axis naval activity in Australian waters', 'AHS Centaur')." },
    { date: "1944-12-25", title: "A U-boat from the Indies", text: "U-862, a German submarine working from the Indies, goes round the south of Australia and sinks a ship off New South Wales and another on the way back (Roskill, vol. III part 2, pp. 205–206)." },
  ],
  data,
};

export default scene;
