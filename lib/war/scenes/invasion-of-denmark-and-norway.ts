/*
  The invasion of Denmark and Norway (Weserübung), 9 April – 10 June 1940
  (spec §11, "Operational"; plan Tasks 8d–8m, batch 8f): the ground Germany
  and Norway with its allies held at five dated phases, the landings, the
  drives up the valleys and along the coast, Narvik, and the civilians.

  Norway's ground is one ring cut to the record's region (4–31°E,
  54.5–71.5°N). Until early May the German landing areas are pockets inside
  it (even-odd fill: holes in the Norwegian ground and German ground of
  their own); from 3 May a line across the country divides the German south
  from the Allied north, with the Germans at Narvik a pocket. Germany's
  ground also takes in Denmark from 9 April and the strip of northern
  Germany inside the map. Sweden stays unshaded: the pockets are drawn a
  little inside the Swedish border.

  The lines are our own approximations from the dated places in Ziemke's
  text (pp. 40–106) and his map 4, generalised to 20–40 km; no map of the
  whole front on these days was available.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { NORDIC_LAND } from "./geo/f-nordic";
import { NORDIC_CITIES, NORDIC_LABELS, NORDIC_RIVERS, NOR_FIN, NOR_PETS, NOR_SEA, NOR_SWE, within } from "./geo/f-nordic-shapes";
import { clipAll, rev, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 4, lon1: 31, lat0: 54.5, lat1: 71.5 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

/** Norway in its borders: Sweden, Finland and Petsamo, then the sea round to Svinesund. */
const NORWAY = ring(NOR_SWE, NOR_FIN.slice(1), NOR_PETS.slice(1), NOR_SEA);
/** Denmark and the strip of northern Germany inside the map (the Øresund and the Baltic are water). */
const DENMARK_REICH: LonLat[] = [[8.0, 54.5], [7.8, 55.5], [8.0, 56.8], [9.5, 57.3], [10.7, 57.8], [10.9, 57.2], [11.5, 56.6], [12.2, 56.15], [12.65, 55.95], [12.6, 55.55], [12.45, 55.2], [12.55, 54.95], [13.5, 54.65], [14.5, 54.5]];

/* 9 April: the landing areas. */
const OSLO_9: LonLat[] = [[10.3, 59.65], [10.4, 60.05], [11.0, 60.05], [11.1, 59.7], [10.7, 59.45]];
const KRISTIANSAND_9: LonLat[] = [[7.8, 58.08], [7.85, 58.25], [8.15, 58.25], [8.2, 58.08]];
const STAVANGER_9: LonLat[] = [[5.5, 58.8], [5.55, 59.05], [5.85, 59.05], [5.85, 58.8]];
const BERGEN: LonLat[] = [[5.1, 60.25], [5.15, 60.5], [5.5, 60.5], [5.5, 60.25]];
const TRONDHEIM_9: LonLat[] = [[10.1, 63.3], [10.2, 63.5], [10.7, 63.5], [10.65, 63.3]];
const NARVIK_9: LonLat[] = [[17.1, 68.38], [17.15, 68.5], [17.55, 68.5], [17.55, 68.38]];

/* 20 April: Oslo to Elverum, Hønefoss and Kongsberg; the south coast from Kristiansand to Stavanger; Trondheim to Stjørdal; Narvik and the railway to the border. */
const SOUTHEAST_20: LonLat[] = [[10.9, 59.15], [11.2, 59.15], [11.55, 59.5], [11.78, 59.82], [12.35, 60.08], [12.5, 60.45], [12.25, 60.9], [11.4, 61.0], [10.7, 60.8], [10.1, 60.45], [9.7, 59.95], [9.6, 59.6], [10.0, 59.2], [10.5, 59.0]];
const SOUTHWEST_20: LonLat[] = [[5.45, 58.7], [5.5, 59.15], [6.2, 59.0], [7.0, 58.4], [8.0, 58.35], [8.6, 58.6], [8.9, 58.5], [8.3, 58.02], [7.2, 57.95], [6.4, 58.15], [5.75, 58.55]];
const TRONDHEIM_20: LonLat[] = [[9.9, 63.25], [10.0, 63.6], [10.9, 63.75], [11.4, 63.55], [11.0, 63.25], [10.4, 63.1]];
const NARVIK_20: LonLat[] = [[17.0, 68.3], [17.05, 68.6], [17.6, 68.62], [18.0, 68.48], [17.95, 68.32], [17.55, 68.28]];
// 28 May: Narvik lost; the Germans east of it along the ore railway toward the border at Bjørnfjell.
const NARVIK_28: LonLat[] = [[17.55, 68.3], [17.6, 68.52], [18.0, 68.48], [17.95, 68.3]];

/* The lines across Norway (west to east), German to the south. */
// 3 May: Namsos and Åndalsnes evacuated; the Germans north of Steinkjer.
const L_MAY3: LonLat[] = [[9.6, 64.4], [11.3, 64.15], [12.0, 64.05], [12.5, 63.95]];
// 28 May: the Germans past Mo, short of Bodø (evacuated by 31 May).
const L_MAY28: LonLat[] = [[11.9, 67.1], [13.5, 67.2], [14.8, 67.25], [15.6, 67.15], [16.4, 67.05]];

// NOR_SWE: index 10 is [12.5, 63.95], 18 is [16.4, 67.05]. NOR_SEA: 11 is [11.6, 67.5], 14 is [10.5, 65.0], 15 is [9.3, 64.2].
const north = (line: LonLat[], swe: number, sea: number) => ring(line, NOR_SWE.slice(swe + 1), NOR_FIN.slice(1), NOR_PETS.slice(1), NOR_SEA.slice(0, sea + 1));
const south = (line: LonLat[], swe: number, sea: number) => ring(rev(line), NOR_SEA.slice(sea + 1), NOR_SWE.slice(0, swe + 1));

const ZN = "Ziemke, The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271, 1959)";

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(NORDIC_LAND, BBOX),
  rivers: NORDIC_RIVERS,
  labels: within(NORDIC_LABELS, BBOX),
  cities: within(NORDIC_CITIES, BBOX),
  phases: [
    {
      date: "1940-04-09",
      source: `${ZN}, ch. 3, pp. 40–61: the landings at Narvik, Trondheim, Bergen, Stavanger, Kristiansand and Oslo on 9 April, and Denmark, whose government capitulated at 0720 (p. 60). The extent of each landing area is our own approximation`,
      front: {
        germany: cut([DENMARK_REICH, OSLO_9, KRISTIANSAND_9, STAVANGER_9, BERGEN, TRONDHEIM_9, NARVIK_9]),
        allies: cut([NORWAY, OSLO_9, KRISTIANSAND_9, STAVANGER_9, BERGEN, TRONDHEIM_9, NARVIK_9]),
      },
      moves: [
        { force: "germany", formation: "3d Mountain Division by destroyer to Narvik", path: [[15.0, 68.0], [16.2, 68.3], [17.1, 68.42]] },
        { force: "germany", formation: "By sea to Trondheim", path: [[8.6, 63.75], [9.5, 63.6], [10.2, 63.45]] },
        { force: "germany", formation: "By sea to Bergen", path: [[4.1, 60.5], [4.7, 60.42], [5.25, 60.38]] },
        { force: "germany", formation: "Airborne to Stavanger (Sola)", path: [[4.5, 58.6], [5.1, 58.8], [5.6, 58.9]] },
        { force: "germany", formation: "By sea to Kristiansand", path: [[8.0, 57.55], [8.0, 57.9], [8.0, 58.1]] },
        { force: "germany", formation: "Up the Oslofjord", path: [[10.6, 58.9], [10.6, 59.3], [10.62, 59.6]] },
        { force: "germany", formation: "XXXI Corps into Denmark", path: [[9.4, 54.75], [9.35, 55.4], [9.6, 56.2]] },
      ],
      battles: [
        { name: "The Danish border", at: [9.2, 54.95], date: "1940-04-09", text: "XXXI Corps crossed the border at 05:15 from Tondern and Flensburg. The weak Danish forces there could not offer serious resistance; German tanks broke the few pockets that formed, and by 08:00 the Danish Army had stopped fighting.", source: `${ZN}, p. 59` },
        { name: "Denmark occupied", kind: "occupation", at: [12.57, 55.68], date: "1940-04-09", text: "German troops crossed the border and landed at Copenhagen; the Danish government capitulated at 07:20 the same morning.", source: `${ZN}, pp. 59–60` },
        { name: "Oscarsborg", at: [10.6, 59.68], date: "1940-04-09", text: "At the Drøbak narrows the guns of Oscarsborg and the torpedo battery at Kaholmen sank the heavy cruiser Blücher, leading the naval force bound for Oslo; the capital was taken from the air the same day.", source: `${ZN}, pp. 51–52` },
        { name: "Narvik (first naval battle)", at: [17.3, 68.43], date: "1940-04-10", text: "At dawn in a snowstorm five British destroyers surprised the German destroyers in Narvik harbour, sinking two and damaging the rest; on the way out, attacked by five more German destroyers, the British had one destroyer sunk, one beached and one badly damaged.", source: `${ZN}, p. 53` },
        { name: "Narvik (second naval battle)", at: [17.3, 68.43], date: "1940-04-13", text: "The battleship Warspite and nine destroyers went up the Ofotfjord and destroyed the rest of the German flotilla: ten German destroyers were lost at Narvik in all, half the German Navy's destroyer strength.", source: `${ZN}, p. 54` },
        { name: "Narvik occupied", kind: "occupation", at: [17.43, 68.44], date: "1940-04-09", text: "Dietl reported at 08:10 that Narvik was in German hands.", source: `${ZN}, p. 46` },
      ],
    },
    {
      date: "1940-04-20",
      source: `${ZN}, ch. 4, pp. 63–86 and map 4 ('Operations in Southern and Central Norway, 9 April–2 May 1940'): the Oslo area secured by 14 April, the forces from Oslo meeting at Elverum on the 20th, Lillehammer taken on the night of the 21st (pp. 67–73); Group Trondheim toward Steinkjer (pp. 78–80); Narvik (pp. 87–91). The areas held are our own approximation`,
      front: {
        germany: cut([DENMARK_REICH, SOUTHEAST_20, SOUTHWEST_20, BERGEN, TRONDHEIM_20, NARVIK_20]),
        allies: cut([NORWAY, SOUTHEAST_20, SOUTHWEST_20, BERGEN, TRONDHEIM_20, NARVIK_20]),
      },
      moves: [
        { force: "germany", formation: "Group Pellengahr up the Gudbrandsdal", path: [[10.55, 60.85], [10.45, 61.2], [9.9, 61.6], [9.2, 62.0]] },
        { force: "germany", formation: "Up the Østerdal toward Trondheim", path: [[11.6, 61.0], [11.3, 61.6], [10.9, 62.3], [10.5, 62.8]] },
        { force: "allies", formation: "British landings at Namsos", path: [[9.5, 64.65], [10.6, 64.55], [11.4, 64.45]] },
        { force: "allies", formation: "British landings at Åndalsnes", path: [[6.2, 63.0], [7.0, 62.75], [7.6, 62.6]] },
      ],
      battles: [
        { name: "Lillehammer", at: [10.47, 61.12], date: "1940-04-21", to: "1940-04-22" },
        { name: "Steinkjer", at: [11.5, 64.01], date: "1940-04-21", to: "1940-04-24" },
        { name: "Narvik", at: [17.43, 68.44], date: "1940-04-09", to: "1940-05-28" },
      ],
    },
    {
      date: "1940-05-03",
      source: `${ZN}, pp. 76–81: Åndalsnes evacuated by the early hours of 2 May and the land link Oslo–Trondheim made; Namsos evacuated on 2–3 May; western Norway's 4th Brigade surrendered on 1 May (p. 84); the Royal Headquarters transferred to Tromsø in the course of April (p. 57; Wikipedia, 'Haakon VII', for the route by Molde). The line north of Steinkjer is our own approximation`,
      front: {
        germany: cut([DENMARK_REICH, south(L_MAY3, 10, 14), NARVIK_20]),
        allies: cut([north(L_MAY3, 10, 14), NARVIK_20]),
      },
      moves: [{ force: "germany", formation: "2d Mountain Division north toward Narvik", path: [[12.0, 64.6], [13.2, 65.6], [14.1, 66.3]] }],
      battles: [{ name: "Narvik", at: [17.43, 68.44], date: "1940-04-09", to: "1940-05-28" }],
    },
    {
      date: "1940-05-28",
      source: `${ZN}, pp. 95–101: the Allied delaying actions north of Mo and the evacuation of Bodø, completed on 31 May; the attack on Narvik from 2340 on 27 May, and the Germans pushed east along the railway. The line short of Bodø and the ground left at Narvik are our own approximation`,
      front: {
        germany: cut([DENMARK_REICH, south(L_MAY28, 18, 11), NARVIK_28]),
        allies: cut([north(L_MAY28, 18, 11), NARVIK_28]),
      },
      moves: [
        { force: "germany", formation: "2d Mountain Division toward Bodø and Fauske", path: [[14.2, 66.4], [14.9, 66.75], [15.3, 67.05]] },
        { force: "allies", formation: "Allied evacuation from Harstad (4–8 June)", path: [[16.3, 68.9], [15.4, 69.35], [14.4, 69.7]] },
      ],
      battles: [{ name: "Narvik", at: [17.43, 68.44], date: "1940-05-27", to: "1940-05-28", text: "French, Polish and Norwegian troops landed at Orneset on the night of 27/28 May and took the town.", source: `${ZN}, pp. 100–101` }],
    },
    {
      date: "1940-06-10",
      source: `${ZN}, pp. 103–104: the Allied evacuation, its rear guard leaving Harstad at 0900 on 8 June, and the armistice the Norwegian command signed on the following day (Wikipedia, 'Norwegian campaign', gives 10 June)`,
      front: {
        germany: cut([DENMARK_REICH, NORWAY]),
      },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "allies", kind: "command_post", name: "Royal Headquarters, Elverum", label: "King", at: [11.56, 60.88], from: "1940-04-09", to: "1940-04-11", source: `${ZN}, pp. 56–57 (the government moved from Hamar to Elverum on 9 April; after a German air attack on 11 April the Royal Headquarters moved north and in the course of April was transferred to Tromsø); Wikipedia, 'Haakon VII' (the bombing of Nybergsund, near Elverum, on 11 April). The position is the town's` },
    { force: "allies", kind: "command_post", name: "King and government, Tromsø", label: "King", at: [18.96, 69.65], from: "1940-05-01", to: "1940-06-07", source: `${ZN}, p. 57 (the Royal Headquarters transferred to Tromsø in the course of April); Wikipedia, 'Haakon VII' (taken aboard HMS Glasgow at Molde; the provisional capital at Tromsø established on 1 May; the royal family and government evacuated from Tromsø on 7 June aboard HMS Devonshire)` },
    { force: "allies", name: "British force and Norwegian 6th Division headquarters, Harstad", label: "Harstad", at: [16.54, 68.8], from: "1940-04-15", to: "1940-06-08", source: `${ZN}, p. 91 (the British force's main base and headquarters at Harstad on Hinnøy, already the Norwegian 6th Division's) and p. 103 (the rear guard left on 8 June). The opening date is approximate` },
  ],
  bases: [],
  civilians: [
    { kind: "evacuation", name: "Oslo", at: [[10.75, 59.91], [11.0, 60.3], [11.07, 60.79]], date: "1940-04-09", to: "1940-04-10", text: "The royal family, the cabinet and most of parliament left the capital by train for Hamar and then Elverum, and the city's people began to leave. The route is schematic.", source: `${ZN}, p. 56` },
    { kind: "bombed", name: "Molde and Åndalsnes", at: [7.16, 62.74], date: "1940-04-26", text: "German bombing on 26 April left Åndalsnes and Molde practically useless as ports. In the whole campaign 535 Norwegian civilians were killed.", source: `${ZN}, p. 76; Wikipedia, 'Norwegian campaign' (the civilian dead)` },
  ],
};

const scene: Scene = {
  id: "invasion-of-denmark-and-norway",
  kind: "operational",
  forces: recordById("invasion-of-denmark-and-norway")!.forces,
  sources: [
    { title: "The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271)", author: "Earl F. Ziemke", year: 1959, kind: "official", page: "pp. 40–106; map 4 (p. 67)", url: "https://archive.org/details/PAM20-271" },
    { title: "Wikipedia: 'Norwegian campaign'", kind: "web", url: "https://en.wikipedia.org/wiki/Norwegian_campaign" },
    { title: "Wikipedia: 'Haakon VII'", kind: "web", url: "https://en.wikipedia.org/wiki/Haakon_VII" },
  ],
  summary:
    "On 9 April 1940 Germany occupied Denmark in a morning and landed troops by sea and air at six Norwegian ports from Oslo to Narvik, to secure the iron-ore route and forestall the Allies. Norway fought on, and British, French and Polish troops landed in central and northern Norway.",
  outcome:
    "German victory. The Germans drove up the valleys from Oslo, linked with Trondheim and forced the Allies out of Åndalsnes and Namsos by early May. At Narvik the Allies retook the town on 28 May but, with France collapsing, evacuated northern Norway on 4–8 June; the Norwegian command signed an armistice and the fighting ended on 10 June 1940.",
  aftermath:
    "King Haakon and the government went into exile in Britain and fought on; Norway and Denmark stayed under German occupation until May 1945.",
  civilians:
    "The people of Oslo began to leave the city on the first day, and German bombing fell on the towns and ports where the Allies landed. The map shows the flight from Oslo and the bombing of Molde and Åndalsnes with their sources; it never shows anything done to civilians.",
  phases: [
    { date: "1940-04-09", title: "Weserübung", text: "Germany occupies Denmark and lands at Oslo, Kristiansand, Stavanger, Bergen, Trondheim and Narvik. Blücher is sunk at the Drøbak narrows, and the king and government leave Oslo for Hamar and Elverum." },
    { date: "1940-04-20", title: "Up the valleys", text: "German columns from Oslo reach Elverum and press up the Gudbrandsdal and the Østerdal; British troops land at Namsos and Åndalsnes. At Narvik the Royal Navy has destroyed the German destroyers (10 and 13 April), and after the bombing of 11 April the king and government have moved north." },
    { date: "1940-05-03", title: "Central Norway lost", text: "Oslo and Trondheim are linked by land and the Allies have left Åndalsnes and Namsos; only the north and the fight for Narvik remain. The king and government have gone by Molde to Tromsø, the provisional capital from 1 May." },
    { date: "1940-05-28", title: "Narvik retaken", text: "Allied troops take Narvik, while the German 2d Mountain Division pushes north toward Bodø." },
    { date: "1940-06-10", title: "The armistice", text: "The Allies evacuate northern Norway; the king and government leave Tromsø for Britain on 7 June, and the Norwegian command lays down its arms." },
  ],
  data,
};

export default scene;
