/*
  The Winter War, 30 November 1939 – 13 March 1940 (spec §11, "Operational";
  plan Tasks 8d–8m, batch 8f): the ground the Soviet Union and Finland held
  at four dated phases, the Soviet thrusts and the Finnish counterstrokes,
  the headquarters and the civilians.

  Fronts are traced by hand from the USMA study's maps (named in each
  phase's `source`) and generalised to about 20 km. The Soviet Union and
  Finland are the record's two "other" sides (spec §11): violet and ochre.
  The map is cut to the record's region (20–35°E, 59.5–70°N), so Åland and
  Leningrad's southern hinterland are off its edge.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { NORDIC_LAND } from "./geo/f-nordic";
import { FIN_1939, FIN_COAST_W, FIN_SWE, ISTHMUS_41, NORDIC_CITIES, NORDIC_LABELS, NORDIC_RIVERS, NOR_FIN, NOR_PETS, within } from "./geo/f-nordic-shapes";
import { clipAll, rev, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 20, lon1: 35, lat0: 59.5, lat1: 70 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

/* Lines run north to south with Finland to the west. */
// 30 November 1939: the border.
const WW_39: LonLat[] = [...FIN_1939, ...ISTHMUS_41];
// The far north and the waist of Finland after the first month: Petsamo lost, the Salla thrust held at Salla.
const NORTH_DEC: LonLat[] = [[29.35, 69.3], [29.6, 69.0], [30.3, 68.95], [29.0, 68.4], [29.25, 67.7], [29.95, 67.1], [29.1, 66.95], [29.0, 66.75], [30.05, 66.5], [29.95, 66.0], [29.9, 65.7]];
const NORTH_MAR: LonLat[] = [[29.35, 69.3], [29.6, 69.0], [30.3, 68.95], [29.0, 68.4], [29.25, 67.7], [29.95, 67.1], [28.6, 66.95], [28.4, 66.8], [30.05, 66.5], [29.95, 66.0], [29.9, 65.7]];
const WAIST_DEC: LonLat[] = [[29.8, 64.95], [29.3, 64.88], [29.85, 64.8], [30.5, 64.25], [30.0, 63.7], [31.2, 63.15], [31.6, 62.9]];
const WAIST_FEB: LonLat[] = [[29.8, 64.9], [30.5, 64.25], [29.75, 64.15], [30.2, 64.0], [30.0, 63.7], [31.2, 63.15], [31.6, 62.9]];
// North of Lake Ladoga: Ägläjärvi, the Kollaa and the shore at Kitelä.
const LADOGA_N: LonLat[] = [[32.2, 62.5], [32.05, 62.25], [31.95, 61.95], [31.6, 61.75], [31.35, 61.62]];
// The Mannerheim Line, Taipale to the Gulf at Humaljoki.
const MANNERHEIM: LonLat[] = [[30.55, 60.6], [30.0, 60.55], [29.5, 60.62], [29.0, 60.62], [28.85, 60.35]];
// 13 March 1940: Taipale, the Vuoksi, Tali, the outskirts of Viipuri and the Soviet bridgehead across Viipuri Bay.
const ISTHMUS_MAR: LonLat[] = [[30.55, 60.6], [30.1, 60.65], [29.85, 60.78], [29.3, 60.8], [28.85, 60.73], [28.7, 60.66], [28.45, 60.65], [28.25, 60.6], [28.15, 60.45], [28.2, 60.35]];

const WW_DEC = [...NORTH_DEC, ...WAIST_DEC, ...LADOGA_N, ...MANNERHEIM];
const WW_FEB = [...NORTH_DEC, ...WAIST_FEB, ...LADOGA_N, ...MANNERHEIM];
const WW_MAR = [...NORTH_MAR, ...WAIST_FEB, ...LADOGA_N, ...ISTHMUS_MAR];

// The Soviet rear beyond the map's edges, and the Barents Sea round to Petsamo.
const REAR = (gulf: LonLat[]): LonLat[] => [...gulf, [28.25, 59.45], [28.25, 58.5], [45, 58.5], [45, 72]];
const PETS_BACK = rev(NOR_PETS).slice(0, 5); // the Jakobselv back to the Pasvik at 69.3°N
const FIN_REST = [...FIN_COAST_W, ...FIN_SWE, ...NOR_FIN];

function grounds(line: LonLat[], gulf: LonLat[], sovietGulf: LonLat[], petsamoLost: boolean) {
  const finland = petsamoLost ? ring(line, gulf, FIN_REST, NOR_PETS.slice(0, 2)) : ring(line, gulf, FIN_REST, NOR_PETS, [[31.6, 69.95]]);
  const soviet = petsamoLost ? ring(line, REAR(sovietGulf), [[31.8, 70.3], [31.2, 69.95]], PETS_BACK) : ring(line, REAR(sovietGulf), [[32.3, 72]]);
  return { "soviet-union": cut([soviet]), finland: cut([finland]) };
}

const USMA = "USMA Department of Military Art and Engineering, The Soviet-Finnish War, 1939–1940 (1948)";

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(NORDIC_LAND, BBOX),
  rivers: NORDIC_RIVERS,
  labels: within(NORDIC_LABELS, BBOX),
  cities: within(NORDIC_CITIES, BBOX),
  phases: [
    {
      date: "1939-11-30",
      source: `${USMA}, map 1 ('Terrain and Communications') and map 2 ('Troop Distribution Prior to Opening of Hostilities and Main Lines of Russian Advance'): the border of 1939`,
      front: grounds(WW_39, [[29.5, 60.05], [28.5, 59.8]], [[29.5, 60.05], [28.5, 59.8]], false),
      moves: [
        { force: "soviet-union", formation: "14th Army on Petsamo", path: [[32.4, 69.6], [31.7, 69.55], [31.15, 69.5]] },
        { force: "soviet-union", formation: "9th Army on Salla", path: [[30.6, 66.95], [29.8, 66.9], [29.0, 66.85]] },
        { force: "soviet-union", formation: "9th Army on Suomussalmi", path: [[30.9, 65.0], [29.9, 64.95], [29.0, 64.88]] },
        { force: "soviet-union", formation: "8th Army on Tolvajärvi", path: [[33.2, 62.2], [32.4, 62.25], [31.7, 62.28]] },
        { force: "soviet-union", formation: "8th Army along Lake Ladoga", path: [[32.8, 61.3], [32.0, 61.45], [31.45, 61.6]] },
        { force: "soviet-union", formation: "7th Army on the Karelian Isthmus", path: [[30.15, 60.2], [29.6, 60.4], [29.1, 60.6]] },
      ],
      battles: [
        { name: "Petsamo", at: [31.35, 69.55], date: "1939-11-30", to: "1939-12-02" },
        { name: "Suomussalmi", at: [28.9, 64.89], date: "1939-12-07", to: "1940-01-08" },
        { name: "Tolvajärvi", at: [31.55, 62.27], date: "1939-12-12" },
        { name: "Kollaa", at: [31.95, 61.95], date: "1939-12-07", to: "1940-03-13" },
        { name: "Taipale", at: [30.55, 60.56], date: "1939-12-06", to: "1940-03-13" },
      ],
    },
    {
      date: "1939-12-30",
      source: `${USMA}, map 3a ('Finnish Defense Line, and Distribution of Russian Divisions About 30 December 1939') and pp. 7–12: Petsamo taken about 2 December; the 122nd Division driven back to Salla by 19 December; the 163rd Division destroyed at Suomussalmi on 30 December and the 44th caught on the Raate road; the Mannerheim Line held. Map 3a shows only the Karelian Isthmus; the lines north of Lake Ladoga follow the text and map 2's axes of advance and are our own approximation`,
      front: grounds(WW_DEC, [[28.4, 60.15], [26.8, 60.0]], [[28.4, 60.15], [26.8, 60.0], [26.8, 59.6]], true),
      moves: [
        { force: "finland", formation: "Finnish counterstroke at Suomussalmi", path: [[28.55, 64.7], [28.9, 64.88], [29.3, 64.9]] },
        { force: "finland", formation: "Finnish counterstroke at Tolvajärvi", path: [[31.25, 62.3], [31.6, 62.28], [32.0, 62.27]] },
      ],
      battles: [
        { name: "Suomussalmi", at: [28.9, 64.89], date: "1939-12-07", to: "1940-01-08" },
        { name: "The Raate road", at: [29.3, 64.9], date: "1940-01-01", to: "1940-01-08" },
        { name: "Kollaa", at: [31.95, 61.95], date: "1939-12-07", to: "1940-03-13" },
        { name: "Taipale", at: [30.55, 60.56], date: "1939-12-06", to: "1940-03-13" },
      ],
    },
    {
      date: "1940-02-01",
      source: `${USMA}, map 3a and pp. 9–12: the line of late December carried forward to 1 February (the January lull), with the 44th Division destroyed on the Raate road on 6–7 January and the 54th Division cut off east of Kuhmo from late January; the Kuhmo line is our own approximation`,
      front: grounds(WW_FEB, [[28.4, 60.15], [26.8, 60.0]], [[28.4, 60.15], [26.8, 60.0], [26.8, 59.6]], true),
      moves: [
        { force: "soviet-union", formation: "7th Army against the Summa sector", path: [[29.2, 60.45], [29.05, 60.55], [28.95, 60.66]] },
        { force: "soviet-union", formation: "13th Army against Taipale and the Vuoksi", path: [[30.45, 60.45], [30.3, 60.55], [30.1, 60.6]] },
      ],
      battles: [
        { name: "Summa", at: [28.93, 60.65], date: "1940-02-01", to: "1940-02-15" },
        { name: "Kuhmo", at: [29.6, 64.13], date: "1940-01-29", to: "1940-03-13" },
        { name: "Kollaa", at: [31.95, 61.95], date: "1939-12-07", to: "1940-03-13" },
        { name: "Taipale", at: [30.55, 60.56], date: "1939-12-06", to: "1940-03-13" },
      ],
    },
    {
      date: "1940-03-13",
      source: `${USMA}, map 3b ('Location of Finnish Defense Line, and Distribution of Russian Divisions at End of War, 13 March 1940') and p. 12: the line at the cease-fire on the Isthmus, with the Soviet bridgehead across the ice of Viipuri Bay; north of Lake Ladoga the lines are our own approximation, with the Salla thrust at Märkäjärvi (map 2)`,
      front: grounds(WW_MAR, [[28.1, 60.1], [26.8, 60.0]], [[28.1, 60.1], [26.8, 60.0], [26.8, 59.6]], true),
      moves: [{ force: "soviet-union", formation: "Across the ice of Viipuri Bay (from 1 March)", path: [[28.6, 60.4], [28.4, 60.48], [28.25, 60.56]] }],
      battles: [
        { name: "Viipuri Bay", at: [28.5, 60.55], date: "1940-03-01", to: "1940-03-13" },
        { name: "Kollaa", at: [31.95, 61.95], date: "1939-12-07", to: "1940-03-13" },
        { name: "Taipale", at: [30.55, 60.56], date: "1939-12-06", to: "1940-03-13" },
      ],
    },
  ],
  hqs: [
    { force: "finland", kind: "command_post", name: "Finnish General Headquarters (Mannerheim), Mikkeli", label: "Päämaja", at: [27.27, 61.69], from: "1939-12", to: "1940-03-13", source: "Wikipedia, 'Winter War' (the Defence Command's wartime headquarters at Mikkeli). The day it opened there is not given: shown from December 1939" },
    { force: "soviet-union", name: "Leningrad Military District HQ (Meretskov), Leningrad", label: "LMD", at: [30.32, 59.94], from: "1939-11-30", to: "1940-01-06", source: `${USMA}, p. 12 (Meretskov removed on 22 December); Wikipedia, 'Winter War' and 'Leningrad Military District' (the Northwestern Front under Timoshenko formed on 7 January 1940). Its position in the city is approximate; the Northwestern Front's HQ is not shown, as no source checked places it` },
  ],
  bases: [{ force: "soviet-union", kind: "port", name: "Murmansk, Northern Fleet base", label: "Murmansk", at: [33.08, 68.97], source: `${USMA}, map 1` }],
  civilians: [
    { kind: "bombed", name: "Helsinki", at: [24.94, 60.17], date: "1939-11-30", text: "Bombed from the first day of the war. Eight Soviet raids on the city in the Winter War killed 97 people in all, by one Finnish count.", source: "Helsingin suurpommitukset helmikuussa 1944, p. 22, as cited by Wikipedia, 'Bombing of Helsinki in World War II'" },
    { kind: "evacuation", name: "Karelia evacuated", at: [[28.75, 60.71], [28.2, 61.05], [27.4, 61.4], [26.7, 61.7]], date: "1940-03-13", to: "1940-03-26", text: "Under the Treaty of Moscow Finland gave up Karelia, Viipuri and the shores of Lake Ladoga. About 410,000 people, some 12% of Finland's population, left the ceded land and were resettled in the rest of the country. The route is schematic.", source: "Wikipedia, 'Evacuation of Finnish Karelia' (citing Wuorinen, 'The Finnish Treaty', Annals of the American Academy, 1948); USMA (1948), pp. 15–16" },
  ],
};

const scene: Scene = {
  id: "winter-war",
  kind: "operational",
  forces: recordById("winter-war")!.forces,
  sources: [
    { title: "The Soviet-Finnish War, 1939–1940", author: "Department of Military Art and Engineering, United States Military Academy", year: 1948, kind: "published", page: "pp. 7–16; maps 1, 2, 3a, 3b", url: "https://ibiblio.org/hyperwar/ETO/Winter/USMA-Finnish/index.html" },
    { title: "Wikipedia: 'Winter War', 'Evacuation of Finnish Karelia', 'Bombing of Helsinki in World War II', 'Leningrad Military District'", kind: "web" },
  ],
  summary:
    "The Soviet Union attacked Finland on 30 November 1939 after Finland refused to cede land on the Karelian Isthmus and lease Hanko. Soviet armies struck along the whole border from Petsamo to the Gulf of Finland; a Soviet-sponsored 'Finnish People's Government' was set up at Terijoki on 1 December.",
  outcome:
    "Soviet victory at great cost. The Finns stopped the attacks north of Lake Ladoga and destroyed whole Soviet divisions at Suomussalmi and on the Raate road; in February the Red Army broke the Mannerheim Line at Summa, and Finland signed the Treaty of Moscow on 12 March; fighting ended on 13 March 1940. The study gives Premier Ryti's figure of about 18,000 Finns killed and Molotov's of 48,795 Soviet dead (p. 15); later research puts both higher (Wikipedia's infobox: 25,904 Finnish and 126,875–167,976 Soviet dead or missing).",
  aftermath:
    "Finland ceded Karelia with Viipuri, the shores of Lake Ladoga, a strip at Salla and part of the Rybachy peninsula, and leased Hanko to the Soviet Union. It kept its independence, and in June 1941 joined the German attack on the Soviet Union (the Continuation War).",
  civilians:
    "Soviet bombers raided Helsinki and other towns from the first day. Some 410,000 people left the ceded Karelia after the peace. The map shows the bombed capital and the evacuation, with their sources; it never shows anything done to civilians.",
  phases: [
    { date: "1939-11-30", title: "The invasion", text: "Soviet armies cross the border from Petsamo to the Karelian Isthmus, and bombers strike Helsinki." },
    { date: "1939-12-30", title: "The Finnish winter victories", text: "On the Isthmus the Mannerheim Line holds. North of Lake Ladoga the Finns win at Tolvajärvi; in the waist of Finland they destroy the 163rd Division at Suomussalmi, and the 44th follows on the Raate road in the first week of January." },
    { date: "1940-02-01", title: "The great offensive", text: "After a January lull the reorganised Red Army, now under Timoshenko, opens its offensive against the Mannerheim Line; the Finns encircle the 54th Division east of Kuhmo." },
    { date: "1940-03-13", title: "The Peace of Moscow", text: "The Mannerheim Line broken at Summa, the Red Army reaches Viipuri and crosses the frozen bay. The treaty signed in Moscow on 12 March takes effect at 11 o'clock on 13 March." },
  ],
  data,
};

export default scene;
