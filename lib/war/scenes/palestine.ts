/**
 * The Italian bombing of Mandatory Palestine, June 1940 – June 1941 (spec
 * §11, "Air"; plan Task 8h): Italian bombers from the Dodecanese against the
 * oil refinery and port of Haifa and, on 9 September 1940, Tel Aviv; in June
 * 1941, during the Syria–Lebanon campaign, German raids from Rhodes and a
 * Vichy French bomber from the north.
 *
 * A raid is drawn only where a source gives both the aircraft sent and the
 * aircraft lost: the Tel Aviv raid of 9 September 1940 and the Vichy bomber
 * over Haifa in June 1941. The other raids (Haifa, 15 and 24 July, August
 * and September 1940; the German raids of 10 and 11–12 June 1941) are told
 * in the text and in the places' sourced civilians text. Routes are
 * schematic: the bombers came from Rhodes, off the map to the north-west,
 * and the Vichy aircraft from Syria or Lebanon, off it to the north.
 */
import { recordById } from "../catalogue";
import type { AirData, Scene } from "../types";
import { PALESTINE_LAND } from "./geo/palestine";

const PLAYFAIR = "Playfair, The Mediterranean and Middle East, vol. I (HMSO 1954)";
const FRUS = "Foreign Relations of the United States, 1940, vol. III (Washington 1958), doc. 796 (Consul General Wadsworth, Jerusalem, 27 September 1940; between pp. 869 and 872)";
const HANSARD = "Hansard, HC Deb 9 October 1940, vol. 365, cc. 383–384W (Palestine, air attacks)";
const WIKI = "Wikipedia, 'Italian bombing of Mandatory Palestine in World War II' (citing Arielli, 'Haifa is still Burning', and the Haaretz and Jerusalem Post accounts)";

const PHASES = [
  {
    date: "1940-07-15",
    title: "Haifa's refinery",
    text: "Italy entered the war on 10 June 1940. On 15 July five Italian aircraft led by Major Ettore Muti bomb Haifa, whose refinery had begun production in June and was becoming the fleet's main source of fuel oil; three oil tanks burn and a power station is damaged. A heavier raid on 24 July hits eastern Haifa. The naval Commander-in-Chief warns that with one heavy anti-aircraft battery and no fighters the refinery will in time be put out of action; but the Italians do not persist (Playfair, p. 79).",
  },
  {
    date: "1940-09-09",
    title: "Tel Aviv",
    text: "Six CANT Z.1007 bombers from Rhodes, sent against Haifa, turn on Tel Aviv and drop their bombs on a residential quarter near the port; one bomber is lost on the way home. Most accounts give 137 killed; the American Consul General's rough count at the end of the month was 124, against some 85 killed in the eight raids on Haifa so far (FRUS). In the Commons the government answered that there were no military objectives in Tel Aviv (Hansard, 9 October 1940). Haifa is bombed again on 21 September.",
  },
  {
    date: "1941-06-10",
    title: "The German and Vichy raids",
    text: "With British and Free French forces invading Vichy-held Syria and Lebanon from 8 June 1941 (Playfair, vol. II, p. 207), some 20 German aircraft from Rhodes attack Haifa early on 10 June, and German aircraft bomb Tel Aviv and Haifa on the night of 11–12 June. A lone Vichy French Martin Maryland trying to bomb Haifa is chased by Australian fighters and shot down by the anti-aircraft guns.",
  },
];

const data: AirData = {
  bbox: { lon0: 33.5, lon1: 36.5, lat0: 29.5, lat1: 33.6 },
  land: PALESTINE_LAND,
  labels: [
    { text: "Mediterranean Sea", at: [34.0, 32.6], kind: "sea" },
    { text: "PALESTINE", at: [35.05, 31.55], kind: "country" },
    { text: "TRANSJORDAN", at: [36.05, 31.0], kind: "country" },
    { text: "LEBANON", at: [35.65, 33.45], kind: "country" },
    { text: "SINAI (EGYPT)", at: [33.95, 30.2], kind: "country" },
  ],
  cities: [
    { name: "Jerusalem", at: [35.22, 31.78], capital: true },
    { name: "Haifa", at: [34.99, 32.81] },
    { name: "Jaffa", at: [34.75, 32.05] },
    { name: "Acre", at: [35.08, 32.93] },
    { name: "Gaza", at: [34.46, 31.5] },
    { name: "Amman", at: [35.93, 31.95] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  bases: [
    {
      force: "uk",
      name: "Haifa: the heavy anti-aircraft battery",
      label: "Haifa AA",
      kind: "flak",
      at: [35.04, 32.79],
      from: "1940-07",
      to: "1941-06",
      source: `${PLAYFAIR}, p. 79 (in July 1940 Haifa had 'only one heavy anti-aircraft battery and no fighter aircraft'); the battery's site is not given: drawn at the refinery, approximate`,
    },
  ],
  raids: [
    {
      date: "1940-09-09",
      force: "axis",
      from: "Rhodes (Italian Dodecanese)",
      target: "Tel Aviv",
      aircraft: 6,
      lost: 1,
      route: [
        [33.5, 33.1],
        [34.3, 32.6],
        [34.77, 32.09],
      ],
      text: "Six CANT Z.1007 Alcione bombers of the Regia Aeronautica, sent against Haifa; avoiding British aircraft, they dropped about four tons of bombs on a civilian quarter near Tel Aviv's port. One was lost on the way back. Route schematic.",
      source: `${WIKI}; route schematic`,
    },
    {
      date: "1941-06-11",
      force: "vichy",
      from: "Vichy-held Syria or Lebanon (airfield not named in our sources)",
      target: "Haifa",
      aircraft: 1,
      lost: 1,
      route: [
        [35.35, 33.6],
        [35.15, 33.15],
        [35.03, 32.82],
      ],
      text: "A lone Martin Maryland of the Vichy French air force, chased by two Royal Australian Air Force fighters and shot down by the anti-aircraft guns. Wikipedia places it on the same day as one of the German raids of 10–12 June: the day is uncertain. Route schematic.",
      source: `${WIKI}; the day (10–12 June 1941) uncertain; route schematic`,
    },
  ],
  targets: [
    {
      name: "Tel Aviv",
      at: [34.77, 32.09],
      kind: "city",
      civilians: "9 September 1940: most accounts give 137 killed; one analysis gives 125 (117 Jews, 7 Arabs and an Australian soldier) (Wikipedia); the American Consul General counted roughly 124 at the end of September (FRUS 1940, vol. III, doc. 796). The British government told the Commons there were no military objectives in the town (Hansard, 9 October 1940). Night of 11–12 June 1941: German bombs hit a nursing home, killing 13 people and injuring 14 (Wikipedia).",
      source: `${WIKI}; ${FRUS}; ${HANSARD}`,
    },
    {
      name: "Haifa",
      at: [35.03, 32.81],
      kind: "city",
      civilians: "15 July 1940: three oil tanks set on fire, two Arab civilians badly hurt, one of whom died. 24 July: 28 Arab and 15 Jewish civilians and a British constable killed, most of them refinery workers. 21 September: 40 Arab civilians killed and 78 wounded in eastern Haifa (Wikipedia). By 27 September the American Consul General counted roughly 85 dead in the eight raids on Haifa (FRUS 1940, vol. III, doc. 796). The July raid destroyed one tank and damaged others (Playfair, p. 79). June 1941: a soldier killed, and a woman died of a heart attack in the night raid of 11–12 June (Wikipedia).",
      source: `${PLAYFAIR}, p. 79; ${FRUS}; ${WIKI}`,
    },
  ],
};

const scene: Scene = {
  id: "palestine",
  kind: "air",
  forces: recordById("palestine")!.forces,
  sources: [
    {
      title: "The Mediterranean and Middle East, vol. I: The Early Successes against Italy (to May 1941)",
      author: "I. S. O. Playfair et al.",
      year: 1954,
      page: "p. 79 (the Haifa refinery, the July raid, the one heavy AA battery)",
      url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/UK-Med-I-4.html",
      kind: "official",
    },
    {
      title: "Foreign Relations of the United States, Diplomatic Papers, 1940, vol. III",
      author: "U.S. Department of State",
      year: 1958,
      page: "docs. 794–798 (pp. 868–875): American Red Cross relief; doc. 796 gives the dead in the raids on Haifa and Tel Aviv",
      url: "https://history.state.gov/historicaldocuments/frus1940v03/d796",
      kind: "official",
    },
    {
      title: "House of Commons debates, 9 October 1940: Palestine (air attacks)",
      author: "Hansard",
      year: 1940,
      page: "vol. 365, cc. 383–384W",
      url: "https://api.parliament.uk/historic-hansard/written-answers/1940/oct/09/palestine-air-attacks",
      kind: "official",
    },
    {
      title: "The Mediterranean and Middle East, vol. II: The Germans come to the help of their Ally (1941)",
      author: "I. S. O. Playfair et al.",
      year: 1956,
      page: "p. 207 (the invasion of Syria and Lebanon from 8 June 1941)",
      url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/UK-Med-2-10.html",
      kind: "official",
    },
    { title: "Italian bombing of Mandatory Palestine in World War II", url: "https://en.wikipedia.org/wiki/Italian_bombing_of_Mandatory_Palestine_in_World_War_II", kind: "web" },
  ],
  summary:
    "From July 1940 Italian bombers from the Dodecanese raided Palestine, aiming chiefly at the oil refinery and port of Haifa, terminal of the pipeline from Iraq. On 9 September 1940 a raid meant for Haifa fell on Tel Aviv, killing more than a hundred people. In June 1941, as British and Free French forces invaded Vichy Syria and Lebanon, German aircraft and a Vichy French bomber raided Haifa and Tel Aviv.",
  outcome:
    "The refinery was damaged but kept working: 'fortunately the Italians did not persist with their attacks' (Playfair, p. 79). The raids killed some 85 people in Haifa and about 124–137 in Tel Aviv in 1940 alone (FRUS 1940, vol. III; Wikipedia).",
  aftermath:
    "Raids went on into 1941 and 1942, mostly small and with few casualties (Wikipedia); Palestine's air defences were strengthened. Vichy France lost Syria and Lebanon in July 1941.",
  civilians:
    "Most of the dead were civilians: Arab workers at the Haifa refinery and the people of eastern Haifa, and the people of Tel Aviv's residential streets near the port on 9 September 1940 (137 killed by most accounts; 124 by the American Consul General's count). By the end of September 1940 some 85 people had been killed in eight raids on Haifa (FRUS 1940, vol. III, doc. 796). In the German night raid of 11–12 June 1941 a nursing home in Tel Aviv was hit and 13 people killed (Wikipedia). The map marks the places bombed with these figures; nothing is shown happening to anyone.",
  phases: PHASES,
  data,
};

export default scene;
