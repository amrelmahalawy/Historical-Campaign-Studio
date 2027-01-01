/*
  Gibraltar, 9 September 1939 – 28 May 1944 (spec §11, "Naval"): the
  fortress and naval base at the gate of the Mediterranean, its civilians
  evacuated in 1940, the Vichy French reprisal raids of 1940, the Italian
  human-torpedo and swimmer attacks from Algeciras, the loss of Ark Royal,
  and the U-boats that tried to force the Straits.

  The Vichy raids were air raids, and a naval map has no place for a raid:
  they are told in the phases' text, and the one ship they sank is a quiet
  marker. Eisenhower's Torch command post in the Rock (November 1942) was an
  Allied, Anglo-American headquarters, and this record has no American
  force, so it is told in the phase text and not drawn as a British HQ.

  Positions in the harbour and the bay are approximate (the sources say
  "the naval harbour" or "the commercial anchorage", not where). U-boat
  positions are uboat.net's. Tracks of Force H and of the U-boats are
  schematic: the sources give where they sailed from and to, not the track.
*/
import { recordById } from "../catalogue";
import type { NavalData, Scene } from "../types";
import { GIBRALTAR_LAND } from "./geo/gibraltar";

const ROSKILL_I = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const ROSKILL_II = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const ROSKILL_III = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const PLAYFAIR_II = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const WIKI = "Wikipedia, Military history of Gibraltar during World War II";
const OLTERRA = "Wikipedia, Olterra";

const PHASES = [
  {
    date: "1939-09-09",
    title: "The fortress at the Straits",
    text: "No. 202 Squadron RAF is ordered to Gibraltar on 9 September; its London flying boats work from the harbour from the first days of the war (Richards, RAF vol. I, p. 350). The Flag Officer, North Atlantic, has a few old destroyers, minesweepers and boarding vessels to patrol the Straits, escort the Gibraltar convoys and enforce contraband control (Roskill vol. I, p. 242).",
  },
  {
    date: "1940-06-28",
    title: "Force H and the evacuation",
    text: "Force H is formed at Gibraltar on 28 June under Admiral Somerville, with Hood, Ark Royal, Valiant, Resolution, Arethusa and four destroyers (Roskill vol. I, p. 242). On 3 July it attacks the French fleet at Mers-el-Kébir, off the map to the east. In the early hours of 5 July French aircraft bomb Gibraltar, and their bombs fall into the bay (Playfair vol. I, pp. 142–143); Wikipedia dates a raid on 18 July that killed a soldier and four civilians. The civilians are evacuated: about 13,500 are first shipped to French Morocco in June and brought back in July (Wikipedia), and in all about 15,000 go in 1940 to Britain, Madeira and Jamaica (Hansard, 31 January 1945).",
  },
  {
    date: "1940-09-24",
    title: "Vichy bombers after Dakar",
    text: "After the failed Free French landing at Dakar on 23 September, Vichy French aircraft bomb Gibraltar on 24 and 25 September as a reprisal (Playfair vol. I, p. 215). Wikipedia gives 64 bombers on the 24th and 83 on the 25th, flying from Algeria and Morocco, with one bomber lost; the armed trawler Stella Sirius is sunk in the harbour. Italian human torpedoes, carried by submarine into the bay, attempt attacks in September and October 1940 and again in May 1941, without result (Playfair vol. II, p. 272).",
  },
  {
    date: "1941-09-20",
    title: "Human torpedoes in the harbour",
    text: "The fourth attempt succeeds: on the morning of 20 September human torpedoes launched in the bay from the submarine Scirè damage the tanker Denbydale inside the naval harbour and sink one ship and force another to beach in the commercial anchorage; the six Italians land in Spain and get home (Playfair vol. II, p. 272). In the latter part of the month the first six German U-boats pass the Straits into the Mediterranean (Roskill vol. I, p. 473).",
  },
  {
    date: "1941-11-13",
    title: "Ark Royal",
    text: "Returning from flying Hurricanes and Blenheims off to Malta, Ark Royal is torpedoed by U-81 at 3.41 p.m. on 13 November. She is taken in tow, but a fire breaks out in a boiler room and she sinks at 6.13 a.m. on the 14th, about 25 miles from Gibraltar; one man dies (Roskill vol. I, p. 533). On 14 December convoy HG 76 sails west with a strong escort under Commander Walker (Roskill vol. I, pp. 478–479).",
  },
  {
    date: "1942-07-13",
    title: "The Olterra",
    text: "Italian swimmers, sent overland through Spain to Algeciras, work from the interned Italian steamer Olterra in Algeciras harbour. Between July 1942 and September 1943 they make four assaults on shipping in the bay: of ten merchant ships attacked, four are sunk and six damaged (Roskill vol. II, p. 343). The first, on 13 July 1942, damages four freighters (Wikipedia).",
  },
  {
    date: "1942-11-05",
    title: "Torch: the hub",
    text: "Gibraltar is the hub of the Allied landings in North Africa: the Rock's airfield, dockyard and stores and the anchorage in the bay serve the whole enterprise (Roskill vol. II, p. 315). Eisenhower runs the landings from a command post in the Rock; General Giraud reaches him there on 7 November (Howe, Northwest Africa, pp. 44, 190). On 8 December human torpedoes from the Olterra attack Nelson, Formidable and Furious and fail; one crew is killed by a depth charge (Wikipedia).",
  },
  {
    date: "1943-05-08",
    title: "The last Italian attacks",
    text: "On 8 May and again on 4 August 1943 human torpedoes from the Olterra hit three merchant ships each in the anchorage (Wikipedia, Olterra). On 4 July General Sikorski, the Polish prime minister, is killed when his aircraft crashes into the sea on take-off from Gibraltar (Wikipedia). With Italy's armistice in September the attacks end.",
  },
  {
    date: "1943-10-31",
    title: "Closing the Straits",
    text: "U-boats try to force the Straits by night. Of five sent in October, U-732 and U-340 are hunted down by Gibraltar's ships and aircraft (Roskill vol. III part 1, p. 43). From February 1944 American Catalinas with magnetic detectors work over the Straits from Port Lyautey; on 24 February they and British ships destroy U-761, though nine of twelve boats get through in the first three months of 1944 (Roskill vol. III part 1, p. 246).",
  },
  {
    date: "1944-05-28",
    title: "The first evacuees return",
    text: "The first party of evacuated civilians leaves Madeira for home (Wikipedia). By the end of January 1945 about 8,400 of the 15,000 have been brought back; the rest wait for want of housing on the Rock (Hansard, 31 January 1945).",
  },
];

const data: NavalData = {
  bbox: { lon0: -6.5, lon1: -4.5, lat0: 35.5, lat1: 36.8 },
  land: GIBRALTAR_LAND,
  labels: [
    { text: "Strait of Gibraltar", at: [-5.62, 35.93], kind: "sea" },
    { text: "Bay of Gibraltar", at: [-5.41, 36.1], kind: "sea" },
    { text: "Alboran Sea", at: [-4.8, 35.75], kind: "sea" },
    { text: "Atlantic Ocean", at: [-6.3, 35.75], kind: "sea" },
    { text: "Spain (neutral)", at: [-5.6, 36.6], kind: "country" },
    { text: "Spanish Morocco", at: [-5.4, 35.6], kind: "country" },
  ],
  cities: [
    { name: "Gibraltar", at: [-5.353, 36.14] },
    { name: "Algeciras", at: [-5.45, 36.13] },
    { name: "Tangier", at: [-5.81, 35.77] },
    { name: "Ceuta", at: [-5.31, 35.89] },
    { name: "Cádiz", at: [-6.29, 36.53] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  ports: [
    {
      force: "uk",
      kind: "naval_base",
      name: "Gibraltar (naval base, dockyard and RAF flying-boat base)",
      label: "Gibraltar",
      at: [-5.36, 36.142],
      source: `${ROSKILL_I}, p. 242 (the Flag Officer, North Atlantic's base; Force H formed there on 28 June 1940); Richards, Royal Air Force 1939–1945, vol. I, p. 350 (No. 202 Squadron's flying boats in the harbour from the first days of the war)`,
    },
    {
      force: "axis",
      name: "Olterra, Algeciras (Italian swimmers' and human-torpedo base)",
      label: "Olterra",
      at: [-5.437, 36.127],
      from: "1942-07",
      to: "1943-09-08",
      source: `${ROSKILL_II}, p. 343 (assaults from the Olterra between July 1942 and September 1943); ${OLTERRA} (the 1942 swimmer attacks went from the nearby Villa Carmela, with the Olterra as observation post; the human-torpedo workshop ready by late autumn 1942; the armistice of 8 September 1943 ended it). Her berth in Algeciras harbour is approximate`,
    },
  ],
  airCover: [],
  convoys: [
    {
      name: "HG 76",
      force: "uk",
      route: [[-5.365, 36.13], [-5.37, 36.1], [-5.4, 36.05], [-5.6, 35.96], [-6.0, 35.95], [-6.5, 35.98]],
      date: "1941-12-14",
      to: "1941-12-15",
      at: [-6.0, 35.95],
      escorts: ["Commander F. J. Walker in the sloop Stork, with two sloops in all, three destroyers and seven corvettes", "the escort carrier Audacity"],
      ships: 32,
      lost: 2,
      text: "Sailed west from Gibraltar on 14 December; the battle opened that night and went on far beyond this map until the 23rd. Two merchant ships were lost, and the escort lost the destroyer Stanley and Audacity; five U-boats were destroyed (Roskill). The map shows only the first night's passage of the Straits.",
      source: `${ROSKILL_I}, pp. 478–479 (32 ships; the escort; two merchant ships lost; five U-boats destroyed); the track through the Straits is schematic`,
    },
  ],
  groups: [
    {
      force: "uk",
      name: "Force H, Operation Perpetual (Malaya, Ark Royal, Argus, Hermione and seven destroyers)",
      kind: "carrier",
      path: [[-5.365, 36.13], [-5.35, 36.08], [-5.1, 36.02], [-4.5, 35.98], [-4.5, 36.08], [-4.75, 36.05]],
      date: "1941-11-10",
      to: "1941-11-14",
      at: [-4.75, 36.05],
      text: "Sailed on 10 November to fly 37 Hurricanes and 7 Blenheims off to Malta, beyond the map's east edge. On the way back Ark Royal was torpedoed on the 13th and sank next morning about 25 miles from Gibraltar.",
      source: `${ROSKILL_I}, p. 533; the track is schematic`,
    },
    {
      force: "axis",
      name: "The first German U-boats into the Mediterranean",
      kind: "uboats",
      path: [[-6.5, 35.9], [-6.0, 35.93], [-5.6, 35.95], [-5.3, 36.0], [-4.5, 36.15]],
      date: "1941-09",
      to: "1941-09",
      at: [-5.6, 35.95],
      text: "Six U-boats from the Biscay bases passed the Straits in the latter part of September 1941, forcing them in darkness; a second group followed in November.",
      source: `${ROSKILL_I}, pp. 473–474 (days not given: the month is the source's); the track is schematic`,
    },
  ],
  sinkings: [
    {
      date: "1940-09-25",
      at: [-5.362, 36.135],
      name: "Stella Sirius",
      force: "uk",
      text: "Armed trawler, sunk in the harbour by bombs in the second day of the Vichy French raids.",
      source: `${WIKI} (citing Sutherland and Canwell); her position in the harbour is approximate`,
    },
    {
      date: "1941-09-20",
      at: [-5.375, 36.15],
      name: "Fiona Shell",
      force: "uk",
      text: "Tanker of 2,444 tons, sunk in the commercial anchorage by an Italian human torpedo from the submarine Scirè. In the same attack the tanker Denbydale was seriously damaged in the naval harbour, and the cargo ship Durham was damaged and beached.",
      source: `${PLAYFAIR_II}, p. 272 (one ship sunk and one beached in the anchorage, Denbydale damaged); names and tonnage from Wikipedia, Italian submarine Scirè (1938); position approximate`,
    },
    {
      date: "1941-11-14",
      at: [-4.75, 36.05],
      name: "HMS Ark Royal",
      force: "uk",
      text: "Aircraft carrier, torpedoed by U-81 at 3.41 p.m. on 13 November and sunk at 6.13 a.m. on the 14th, about 25 miles from Gibraltar, after a fire in her port boiler room; one man of her company died.",
      source: `${ROSKILL_I}, p. 533; position approximate (Wikipedia's coordinates for the article; the board of inquiry put her 22 nautical miles east of Europa Point)`,
    },
    {
      date: "1943-05-08",
      at: [-5.38, 36.14],
      name: "Camerata",
      force: "uk",
      text: "British freighter of 4,875 tons, sunk in the bay by a human torpedo from the Olterra. The same night the American Liberty ship Pat Harrison was damaged beyond repair and the British Mahsud settled on the bottom.",
      source: `${OLTERRA} (citing Borghese and the US Navy's chronology); the fates differ between accounts, and Roskill, vol. II, p. 343, counts four ships sunk and six damaged in all the Olterra's attacks; position approximate`,
    },
    {
      date: "1943-08-04",
      at: [-5.385, 36.13],
      name: "Stanridge",
      force: "uk",
      text: "British freighter of about 6,000 tons, sunk in shallow water in the last Olterra attack, at about 4 a.m. The Liberty ship Harrison Grey Otis became a total loss and the Norwegian ship Thorshøvdi was broken in two.",
      source: `${OLTERRA} (citing Borghese and warsailors.com); position approximate`,
    },
    {
      date: "1943-10-31",
      at: [-5.867, 35.9],
      name: "U-732",
      force: "axis",
      text: "U-boat trying to pass the Straits, sunk north of Tangier by depth charges from the trawler Imperialist and the destroyer Douglas; 31 died and 18 survived.",
      source: `${ROSKILL_III}, p. 43 and the appendix of U-boats sunk; uboat.net, U-732 (position 35.54N 05.52W, and the dead)`,
    },
    {
      date: "1943-11-02",
      at: [-5.233, 35.817],
      name: "U-340",
      force: "axis",
      text: "U-boat hunted by the sloop Fleetwood, the destroyers Active and Witherington and a Wellington, and scuttled south-east of Punta Almina; 1 died and 48 survived.",
      source: `${ROSKILL_III}, p. 43 (its appendix dates her loss 1 November); uboat.net, U-340 (scuttled at 04:30 on 2 November, 35.49N 05.14W)`,
    },
    {
      date: "1944-02-24",
      at: [-5.75, 35.917],
      name: "U-761",
      force: "axis",
      text: "U-boat found in the Straits by American Catalinas with magnetic detectors and attacked with British destroyers Anthony and Wishart and other aircraft, then scuttled; 9 died and 48 survived.",
      source: `${ROSKILL_III}, p. 246; uboat.net, U-761 (35.55N 05.45W, and the dead)`,
    },
  ],
};

const scene: Scene = {
  id: "gibraltar",
  kind: "naval",
  forces: recordById("gibraltar")!.forces,
  sources: [
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill", year: 1954, kind: "official", page: "pp. 242, 473–474, 478–479, 533; read in the archive.org scan, whose running heads give the pages", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill", year: 1956, kind: "official", page: "pp. 315, 343", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-RN-II/index.html" },
    { title: "The War at Sea 1939–1945, vol. III part 1: The Offensive", author: "S. W. Roskill", year: 1960, kind: "official", page: "pp. 43, 246; read in the archive.org scan", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-1" },
    { title: "The Mediterranean and Middle East, vol. I: The Early Successes against Italy", author: "I. S. O. Playfair", year: 1954, kind: "official", page: "pp. 142–143, 215", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/index.html" },
    { title: "The Mediterranean and Middle East, vol. II: The Germans Come to the Help of Their Ally", author: "I. S. O. Playfair", year: 1956, kind: "official", page: "p. 272", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/index.html" },
    { title: "Royal Air Force 1939–1945, vol. I: The Fight at Odds", author: "Denis Richards", year: 1953, kind: "official", page: "p. 350", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-RAF-I/index.html" },
    { title: "Northwest Africa: Seizing the Initiative in the West", author: "George F. Howe", year: 1957, kind: "official", page: "pp. 44, 190", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-NWA/index.html" },
    { title: "House of Commons, written answer on Gibraltar evacuees (HC Deb 31 January 1945, vol. 407, c. 1476W)", year: 1945, kind: "official", url: "https://api.parliament.uk/historic-hansard/written_answers/1945/jan/31/gibraltar-evacuees-repatriation" },
    { title: "uboat.net: U-340, U-732, U-761", url: "https://uboat.net/", kind: "web" },
    { title: "Wikipedia: Military history of Gibraltar during World War II; Olterra; Italian submarine Scirè (1938); HMS Ark Royal (91)", url: "https://en.wikipedia.org/wiki/Military_history_of_Gibraltar_during_World_War_II", kind: "web" },
  ],
  summary:
    "Gibraltar held the western gate of the Mediterranean. Its harbour was the base of Force H and of the escorts of the Gibraltar convoys, its flying boats and later its airfield watched the Straits, and in November 1942 it was the hub of the landings in North Africa. It was bombed by Vichy French aircraft in 1940, attacked again and again by Italian human torpedoes and swimmers from across the bay in Spain, and its waters were where U-boats tried to slip into the Mediterranean.",
  outcome:
    "The fortress held throughout. Spain stayed out of the war, and the Italian attacks sank or damaged merchant ships but no warship.",
  aftermath:
    "From 1943 the Straits were closed ever more tightly to U-boats by aircraft and ships from Gibraltar and Morocco. The evacuated civilians began to come home in 1944, but many waited years for want of housing on the Rock.",
  civilians:
    "About 15,000 Gibraltarian civilians were evacuated in 1940 to Britain, Madeira and Jamaica (Hansard, 31 January 1945); about 13,500 had first been shipped to French Morocco in June and brought back in July when Vichy would not keep them (Wikipedia). Wikipedia gives four civilians killed in a Vichy raid of July 1940, and others killed in the raids of September 1940, without a figure. The first evacuees left Madeira for home on 28 May 1944; by January 1945 about 8,400 had returned (Hansard).",
  phases: PHASES,
  data,
};

export default scene;
