/*
  The Continuation War, 25 June 1941 – 19 September 1944 (spec §11,
  "Operational"; plan Tasks 8d–8m, batch 8f): the ground Finland, Germany
  and the Soviet Union held at five dated phases, the offensives of 1941 and
  1944, the headquarters and the civilians.

  Where this map and the Eastern Front scene (eastern-front.ts) cover the
  same days, the lines are that file's points: Finland's border of 1940, the
  front from the Litsa to the Svir (autumn 1941 to June 1944), the Karelian
  Isthmus at the old border and after the fall of Vyborg, Leningrad's
  southern front, the Oranienbaum pocket and the Narva line. One difference
  is deliberate: eastern-front.ts draws the far north (the Litsa, Salla and
  Kestenga fronts) with Finland's ground, as the overview maps do; here the
  ground the German corps took beyond the 1940 border is Germany's. Petsamo
  and Finnish Lapland behind it stay Finland's (Finnish territory under the
  German command). Norway, Sweden and the German-held Baltic coast west of
  Estonia are left unshaded; the map is cut to the record's region
  (20–42°E, 59–70.5°N).
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { NORDIC_LAND } from "./geo/f-nordic";
import { FIN_1940, FIN_FRONT, FIN_SWE, ISTHMUS_41, ISTHMUS_44, LADOGA, NORDIC_CITIES, NORDIC_LABELS, NORDIC_RIVERS, NOR_FIN, NOR_PETS, within } from "./geo/f-nordic-shapes";
import { clipAll, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 20, lon1: 42, lat0: 59, lat1: 70.5 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

/* Lines run north to south with Finland (or Germany) to the west. */
// The sector under German command: the front from the Litsa by Salla to Kestenga, meeting the Finnish sector north
// of Ukhta. In 1941 the Kestenga front was held by the Finnish III Corps, with SS-Division "Nord" and Group J, under
// the German Army of Norway; the XVIII Mountain Corps took command at Kestenga on 3 July 1942 (Ziemke 1959,
// pp. 167–170, 228). The III Corps also held Ukhta (pp. 168–170, 222); from early 1944 the Twentieth Mountain Army
// took over Ukhta too (p. 273; map 22, the German front line on 6 September 1944, seen in the archive.org scan).
const GER_41 = ring(FIN_FRONT.slice(0, 8), FIN_1940.slice(0, 8).reverse()); // to [31.3, 65.65] and [29.9, 65.7]
const GER_44 = ring(FIN_FRONT.slice(0, 10), FIN_1940.slice(0, 9).reverse()); // to [31.1, 64.9] and [29.8, 64.9]
// The Finnish withdrawal of summer 1944 in East Karelia: from the Rukajärvi front, held to the end, south near the
// 1940 border by Ilomantsi to the U-line (the Uksu, Loimola and Tolva lakes) on Lake Ladoga, after Ziemke (1959),
// p. 280 and map 21; generalised and approximate.
const KAR_44: LonLat[] = [[32.0, 63.6], [31.7, 63.1], [31.5, 62.75], [31.9, 62.4], [32.05, 62.15], [31.85, 61.85], [31.55, 61.57], [31.3, 61.0]];

// Leningrad's southern front and the Volkhov, Sept 1941 – Jan 1944; the Oranienbaum pocket; the Narva line (eastern-front.ts).
const LEN_SOUTH_41: LonLat[] = [[29.9, 60.02], [30.15, 59.84], [30.33, 59.77], [30.6, 59.73], [30.98, 59.88], [31.08, 60.02], [31.25, 60.02]];
const VOLKHOV_41: LonLat[] = [[31.35, 59.97], [31.2, 59.75], [31.7, 59.45], [32.0, 59.45], [32.6, 59.75], [33.3, 59.8], [33.65, 59.68], [33.5, 59.35], [33.0, 59.1], [31.95, 59.1], [31.6, 58.85]];
const ORANIENBAUM: LonLat[] = [[29.05, 59.98], [29.8, 59.97], [29.85, 59.86], [29.55, 59.76], [29.2, 59.8], [29.0, 59.9]];
const NARVA_44: LonLat[] = [[28.0, 59.5], [27.95, 59.35], [27.75, 59.0], [27.55, 58.6]];
// The Estonian coast held by the Germans (water), from the west to Leningrad (1941) or to Narva (1944).
const BALTIC_41: LonLat[] = [[21.2, 58.6], [22.2, 59.3], [24.0, 59.75], [26.5, 59.8], [27.8, 59.9], [29.0, 60.03]];
const BALTIC_44: LonLat[] = [[21.2, 58.6], [22.2, 59.3], [24.0, 59.75], [26.5, 59.75], [27.9, 59.6]];
// The Soviet coast of the Gulf, Estonia included, before the Germans came (water).
const SOVIET_GULF_41: LonLat[] = [[27.3, 60.15], [26.0, 59.88], [24.0, 59.82], [23.2, 59.62], [22.2, 59.4], [21.0, 58.8]];
const GULF_1944: LonLat[] = [[29.6, 60.05], [29.0, 59.95], [28.6, 59.85], [28.3, 59.75]];

// Finland's coast from the Gulf (east of Vyborg) round Hanko to the Gulf of Bothnia and Tornio (water).
const FIN_GULF: LonLat[] = [[27.3, 60.2], [26.0, 59.95], [24.0, 59.9], [23.4, 59.7], [22.5, 59.7], [19.3, 59.85], [19.3, 60.6], [20.5, 63.0], [21.0, 63.6], [23.0, 65.3], [24.15, 65.8]];
const FIN_REST: LonLat[] = [...FIN_GULF, ...FIN_SWE.slice(1), ...NOR_FIN.slice(1), ...NOR_PETS.slice(1), [31.6, 69.95]];
/** The Hanko peninsula, leased to the Soviet Union in 1940 and besieged until its garrison left on 3 December 1941 (Ziemke 1959, p. 203). */
const HANKO: LonLat[] = [[22.8, 59.97], [23.25, 59.97], [23.35, 59.85], [23.0, 59.78], [22.8, 59.82]];

const SOVIET_REAR = (from: LonLat): LonLat[] => [from, [from[0], 58.5], [42.5, 58.5], [42.5, 72], [32.2, 70.6]];

/** Finland's ground from the Barents Sea down its 1940 border to the German sector, then along a southern front. */
const finland41 = (south: LonLat[]) => ring(FIN_1940.slice(0, 8), FIN_FRONT.slice(7), south, FIN_REST);
const finland44 = (south: LonLat[]) => ring(FIN_1940.slice(0, 9), south, FIN_REST);

const front41 = {
  finland: cut([ring(FIN_1940, FIN_REST), HANKO]),
  "soviet-union": cut([ring(FIN_1940, SOVIET_GULF_41, SOVIET_REAR([21.0, 58.5]).slice(1)), HANKO]),
};
const frontKarelia41 = {
  finland: cut([finland41([...LADOGA, ...ISTHMUS_41, [29.5, 60.05], [28.6, 60.15]])]),
  germany: cut([GER_41, ring(BALTIC_41, LEN_SOUTH_41, VOLKHOV_41, [[31.6, 58.5], [21.2, 58.5]]), ORANIENBAUM]),
  "soviet-union": cut([ring(FIN_FRONT, LADOGA, ISTHMUS_41, LEN_SOUTH_41, VOLKHOV_41, SOVIET_REAR([31.6, 58.5]).slice(1)), ORANIENBAUM]),
};
const frontJune44 = {
  finland: cut([finland44([...FIN_FRONT.slice(9), ...LADOGA, ...ISTHMUS_41, [29.5, 60.05], [28.6, 60.15]])]),
  germany: cut([GER_44, ring(BALTIC_44, NARVA_44, [[21.2, 58.5]])]),
  "soviet-union": cut([ring(FIN_FRONT, LADOGA, ISTHMUS_41, GULF_1944, NARVA_44, SOVIET_REAR([27.55, 58.5]).slice(1))]),
};
const frontSummer44 = {
  finland: cut([finland44([...FIN_FRONT.slice(9, 11), ...KAR_44, ...ISTHMUS_44])]),
  germany: cut([GER_44, ring(BALTIC_44, NARVA_44, [[21.2, 58.5]])]),
  "soviet-union": cut([ring(FIN_FRONT.slice(0, 11), KAR_44, ISTHMUS_44, NARVA_44, SOVIET_REAR([27.55, 58.5]).slice(1))]),
};

const ZN = "Ziemke, The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271, 1959)";
const Z = "Ziemke, Stalingrad to Berlin: The German Defeat in the East (CMH 1968)";
const WP = "Wikipedia, 'Continuation War'";

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(NORDIC_LAND, BBOX),
  rivers: NORDIC_RIVERS,
  labels: within(NORDIC_LABELS, BBOX),
  cities: within(NORDIC_CITIES, BBOX),
  phases: [
    {
      date: "1941-06-25",
      source: `Finland's border of the Treaty of Moscow (March 1940), with the points of eastern-front.ts so the two maps agree; ${ZN}, p. 139 (the attacks of 29 June and 1 July), pp. 189–191 (Hanko; the Finnish offensive from 10 July, the Isthmus from 31 July) and map 17 ('Finnish Operations, June–December 1941'); ${WP} (the Soviet air raids of 25 June)`,
      front: front41,
      moves: [
        { force: "germany", formation: "Mountain Corps Norway toward the Litsa (from 29 June)", path: [[30.9, 69.45], [31.5, 69.5], [32.0, 69.5]] },
        { force: "germany", formation: "XXXVI Corps on Salla (from 1 July)", path: [[28.4, 66.85], [29.3, 66.88], [30.3, 66.95]] },
        { force: "finland", formation: "Finnish III Corps toward Ukhta and Kestenga (from 1 July)", path: [[29.2, 65.3], [30.1, 65.3], [30.9, 65.3]] },
        { force: "finland", formation: "Army of Karelia round Lake Ladoga (from 10 July)", path: [[30.5, 61.95], [31.6, 61.6], [32.7, 61.2], [33.4, 60.85]] },
        { force: "finland", formation: "Army of Karelia on Petrozavodsk (September)", path: [[31.5, 62.5], [32.6, 62.2], [33.8, 61.85]] },
        { force: "finland", formation: "II and IV Corps on the Karelian Isthmus (from 31 July)", path: [[28.9, 61.05], [29.4, 60.75], [29.95, 60.4]] },
      ],
      battles: [
        { name: "Hanko", at: [22.95, 59.84], date: "1941-06-25", to: "1941-12-03" },
        { name: "The Litsa", at: [32.0, 69.45], date: "1941-06-29" },
        { name: "Salla", at: [28.65, 66.83], date: "1941-07-01" },
        { name: "Viipuri retaken", at: [28.75, 60.71], date: "1941-08-29" },
        { name: "Petrozavodsk", at: [34.36, 61.79], date: "1941-10-01" },
      ],
    },
    {
      date: "1941-12-06",
      source: `${ZN}, map 17 ('Finnish Operations, June–December 1941': the Finnish front of 6 December from Rugozero by Medvezh'yegorsk and Povenets to the Svir, the old border on the Isthmus, the German front of 30 December round Leningrad) and pp. 194, 200, 203 (the old border on 2 September, Petrozavodsk on 1 October, Medvezh'yegorsk on 5 December and Povenets on the 6th). The lines keep eastern-front.ts's points, which agree with the map at this scale; the German front from the Litsa to Kestenga and the boundary of the sectors north of Ukhta are approximate. The ground shaded German north of Ukhta is the Army of Norway's sector: at Kestenga it was held by the Finnish III Corps with SS-Division 'Nord' under German command until the XVIII Mountain Corps took over there on 3 July 1942 (pp. 167–170, 228); the III Corps also held Ukhta (pp. 168–170)`,
      front: frontKarelia41,
      moves: [],
      battles: [{ name: "Medvezhyegorsk and Povenets", at: [34.45, 62.92], date: "1941-12-05", to: "1941-12-06" }],
    },
    {
      date: "1944-06-10",
      source: `${ZN}, map 21 ('The Soviet Summer Offensive Against Finland, June–July 1944': the front line on 10 June) and pp. 278–280 (the breakthrough of 10 June); from early 1944 the Twentieth Mountain Army held the Ukhta sector as well (p. 273). The Narva line south of the Gulf keeps eastern-front.ts's points and is approximate`,
      front: frontJune44,
      moves: [
        { force: "soviet-union", formation: "21st Army at Valkeasaari (from 10 June)", path: [[30.3, 60.18], [29.95, 60.35], [29.55, 60.5], [29.1, 60.65]] },
        { force: "soviet-union", formation: "Karelian Front across the Svir (from 21 June)", path: [[33.6, 60.55], [33.45, 60.95], [33.3, 61.35]] },
        { force: "soviet-union", formation: "Karelian Front on Petrozavodsk", path: [[35.2, 62.4], [34.8, 62.1], [34.45, 61.85]] },
      ],
      battles: [
        { name: "Valkeasaari", at: [30.2, 60.25], date: "1944-06-10" },
        { name: "Viipuri", at: [28.75, 60.71], date: "1944-06-20", to: "1944-06-21", text: "Viipuri fell on 20 June by Wikipedia's sources (Erickson 1993, p. 197); Ziemke has the Russians occupying it on 21 June.", source: `${ZN}, p. 284; Wikipedia, 'Continuation War'` },
        { name: "The Svir", at: [33.55, 60.75], date: "1944-06-21" },
        { name: "Tali–Ihantala", at: [28.85, 60.8], date: "1944-06-25", to: "1944-07-09" },
      ],
    },
    {
      date: "1944-07-15",
      source: `${ZN}, map 21 (the Vyborg–Vuoksi line and the U-line) and pp. 280, 284–285 (Petrozavodsk given up on 30 June; the Finnish divisions in the U-line by 10 July); the Isthmus keeps eastern-front.ts's points for the line after the fall of Vyborg. The line from Rukajärvi to the U-line is generalised and approximate`,
      front: frontSummer44,
      moves: [{ force: "soviet-union", formation: "32nd Army on Ilomantsi (late July)", path: [[32.6, 63.0], [32.1, 62.85], [31.65, 62.75]] }],
      battles: [
        { name: "Tali–Ihantala", at: [28.85, 60.8], date: "1944-06-25", to: "1944-07-09" },
        { name: "Nietjärvi (the U-line)", at: [31.75, 61.75], date: "1944-07-10", to: "1944-07-17" },
        { name: "Ilomantsi", at: [31.15, 62.7], date: "1944-07-26", to: "1944-08-13" },
      ],
    },
    {
      date: "1944-09-04",
      source: `${Z}, p. 390 (both sides accepted 0700 on 4 September as the time of the cease-fire; the Finns stopped as agreed, but the Russians let their operations run another twenty-four hours, to 5 September) and map 34 ('The German Withdrawal From Finland', p. 392: the German front line on 6 September 1944, from Pechenga by Salla and Kestenga to Ukhta); ${ZN}, p. 291. The Finnish front of mid-July carried forward (stalemate from August, by Wikipedia, 'Svir–Petrozavodsk offensive')`,
      front: frontSummer44,
      moves: [],
      battles: [{ name: "Ilomantsi", at: [31.15, 62.7], date: "1944-07-26", to: "1944-08-13" }],
    },
  ],
  hqs: [
    { force: "finland", kind: "command_post", name: "Finnish General Headquarters (Mannerheim), Mikkeli", label: "Päämaja", at: [27.27, 61.69], from: "1941-06-25", to: "1944-09-19", source: "Ziemke, The German Northern Theater of Operations (DA Pam 20-271, 1959), p. 198 (Jodl flew to Mikkeli to see Mannerheim on 4 September 1941) and p. 276, n. ('im finnischen Hauptquartier, Mikkeli'); Wikipedia, 'Mikkeli' and 'Continuation War' (Päämaja, the Defence Command's headquarters, at Mikkeli). Its position in the town is approximate. German and Soviet HQs are not shown: no source checked places them on these dates" },
  ],
  bases: [{ force: "soviet-union", kind: "port", name: "Hanko naval base", label: "Hanko", at: [22.95, 59.83], from: "1941-06-25", to: "1941-12-03", source: `${ZN}, pp. 189–190 and p. 203, n. 32 (the Russians evacuated Hanko on 3 December; Wikipedia, 'Battle of Hanko (1941)', has 2 December)` }],
  civilians: [
    { kind: "siege", name: "Leningrad", at: [30.32, 59.94], date: "1941-09-08", to: "1944-01-27", text: "Cut off by land on 8 September 1941 and relieved on 27 January 1944, with the Finnish army on the Karelian Isthmus holding the northern side of the ring; how far Finland took part in the siege is still disputed. Estimates of the civilian dead run from 632,253 to 1,042,000.", source: "Wikipedia, 'Continuation War' (citing Glantz, The Siege of Leningrad, 2001, p. 179, and Barber 2017, p. 7); the same figures as eastern-front.ts" },
    { kind: "bombed", name: "Helsinki", at: [24.94, 60.17], date: "1944-02-06", to: "1944-02-27", text: "Three great Soviet raids in February 1944, over 6,000 sorties in all; the air defences kept most bombs off the city. 146 people were killed in Helsinki, 6 of them soldiers. Air raids killed 939 Finnish civilians in the whole war.", source: "Wikipedia, 'Bombing of Helsinki in World War II' and 'Continuation War' (Mäkelä 1967, p. 20; Leskinen & Juutilainen 2005, pp. 1150–1162)" },
    { kind: "evacuation", name: "Karelia evacuated again", at: [[28.75, 60.71], [28.2, 61.05], [27.4, 61.4], [26.7, 61.7]], date: "1944-06-10", to: "1944-09-19", text: "About 260,000 people had gone back to Karelia after 1941. As the Red Army came on in 1944 they left again: only 19 chose to stay as Soviet citizens. The route is schematic.", source: "Wikipedia, 'Continuation War' (Hietanen 1992, pp. 130–139) and 'Evacuation of Finnish Karelia'" },
  ],
};

const scene: Scene = {
  id: "continuation-war",
  kind: "operational",
  forces: recordById("continuation-war")!.forces,
  sources: [
    { title: "The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271)", author: "Earl F. Ziemke", year: 1959, kind: "official", page: "pp. 139, 167–170, 189–203, 228, 273–291; maps 17, 21 and 22 (archive.org scan)", url: "https://archive.org/details/PAM20-271" },
    { title: "Stalingrad to Berlin: The German Defeat in the East", author: "Earl F. Ziemke", year: 1968, kind: "official", page: "pp. 387–391; map 34 (p. 392)", url: "https://ibiblio.org/hyperwar/USA/USA-EF-Defeat/USA-EF-Defeat-18.html" },
    { title: "Finland in the Second World War: Between Germany and Russia (Vehviläinen 2002), as cited by Wikipedia; not checked", kind: "web", url: "https://en.wikipedia.org/wiki/Continuation_War" },
    { title: "Wikipedia: 'Continuation War', 'Svir–Petrozavodsk offensive', 'Battle of Hanko (1941)', 'Bombing of Helsinki in World War II', 'Evacuation of Finnish Karelia'", kind: "web" },
  ],
  summary:
    "On 25 June 1941, three days after Germany invaded the Soviet Union, Soviet bombers struck Finnish airfields and Finland went to war again. German corps attacked from Finnish Lapland toward Murmansk and the Murmansk railway; the Finnish army retook the land lost in 1940 and went on into East Karelia as far as the Svir.",
  outcome:
    "Soviet victory. After two and a half years of a static front, the Red Army's offensive of June 1944 took Viipuri and drove the Finns out of East Karelia, but was held at Tali–Ihantala, on the U-line and at Ilomantsi. Finland agreed a cease-fire on 4 September and signed the Moscow Armistice on 19 September 1944. Wikipedia's infobox gives 63,200 Finnish, 23,200 German and 250,000–305,000 Soviet dead or missing.",
  aftermath:
    "Finland went back to the border of 1940, ceded Petsamo, leased Porkkala to the Soviet Union and paid reparations. It had to drive the German 20th Mountain Army out of Lapland: the Lapland War.",
  civilians:
    "Leningrad lay under siege for nearly 900 days, with the Finnish army holding the ring's northern side. In occupied East Karelia about 85,000 people stayed behind; nearly 30% of the Russians among them were interned in Finnish camps, where more than 3,500 died, mostly of hunger (Kirby 2006, p. 225; Vehviläinen 2002, p. 107, as cited by Wikipedia). Helsinki was bombed in February 1944, and Karelia's people were evacuated a second time that summer. The map shows the siege, the bombing and the evacuation with their sources; it never shows anything done to civilians.",
  phases: [
    { date: "1941-06-25", title: "War again", text: "Soviet bombers raid Finland; Germany's Army of Norway attacks from Petsamo and Salla, and the Finnish army strikes round Lake Ladoga and up the Karelian Isthmus. The Soviet base at Hanko is besieged." },
    { date: "1941-12-06", title: "The front settles", text: "The Finns stand on the Svir and at Maselskaya, and on the old border on the Isthmus north of besieged Leningrad. The German drive on Murmansk has stopped on the Litsa, and the one on the railway short of Kandalaksha; Hanko's garrison has left by sea." },
    { date: "1944-06-10", title: "The Soviet offensive", text: "After two and a half quiet years the Leningrad Front breaks through on the Isthmus; Viipuri falls on 20 June, and the Karelian Front crosses the Svir." },
    { date: "1944-07-15", title: "The line holds", text: "The Finns stop the Red Army at Tali–Ihantala and on the U-line north of Lake Ladoga, after giving up East Karelia; at Ilomantsi two Soviet divisions are surrounded and broken." },
    { date: "1944-09-04", title: "Cease-fire", text: "Finland lays down its arms on 4 September; the Moscow Armistice of 19 September restores the border of 1940, gives Petsamo to the Soviet Union and binds Finland to drive out the Germans." },
  ],
  data,
};

export default scene;
