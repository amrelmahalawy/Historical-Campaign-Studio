/*
  The Italian invasion of Albania, 7–12 April 1939 (spec §11, "Operational";
  plan Task 8e).

  Ground: Albania's on 7 April; on 8 April the four beachheads and the
  Durrës–Tirana road are drawn as Italy's, round the places Fischer names
  (Albania at War, 1999, pp. 21–22, 26), by hand and approximate; on 12
  April, when the assembly voted the union with Italy, the whole country is
  drawn as Italy's. No source gives a line for 9–11 April. The landing
  arrows' sea legs are schematic.

  No headquarters are drawn: we found no source placing Guzzoni's command
  post or an Albanian one.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { ALBANIA_1939, ALBANIA_8_APRIL, ALBANIA_LAND, ITALY_8_APRIL } from "./geo/italian-invasion-of-albania";

const WIKI = "Wikipedia, 'Italian invasion of Albania'";
const FISCHER = "Fischer, Albania at War, 1939–1945 (1999)";
const GROUND = "Albania's border of 1939 (Natural Earth 1:50m, which matches it at this scale)";

const data: OperationalData = {
  bbox: { lon0: 19.0, lon1: 21.1, lat0: 39.6, lat1: 42.7 },
  land: ALBANIA_LAND,
  rivers: [],
  labels: [
    { text: "Adriatic Sea", at: [19.15, 41.6], kind: "sea" },
    { text: "Strait of Otranto", at: [19.2, 40.2], kind: "sea" },
    { text: "YUGOSLAVIA", at: [20.4, 42.5], kind: "country" },
    { text: "GREECE", at: [20.8, 39.75], kind: "country" },
    { text: "ALBANIA", at: [20.2, 41.0], kind: "country" },
  ],
  cities: [
    { name: "Tirana", at: [19.82, 41.33], capital: true },
    { name: "Durrës", at: [19.44, 41.31] },
    { name: "Vlorë", at: [19.49, 40.47] },
    { name: "Shkodër", at: [19.51, 42.07] },
    { name: "Elbasan", at: [20.08, 41.11] },
    { name: "Korçë", at: [20.78, 40.62] },
    { name: "Gjirokastër", at: [20.14, 40.08] },
    { name: "Sarandë", at: [20.0, 39.87] },
    { name: "Shëngjin", at: [19.59, 41.81] },
    { name: "Fier", at: [19.56, 40.72] },
  ],
  phases: [
    {
      date: "1939-04-07",
      source: `${GROUND}. The four landings: ${FISCHER}, pp. 21–22; the arrows' sea legs are schematic`,
      front: { albania: [ALBANIA_1939] },
      moves: [
        { force: "italy", formation: "Landing at Shëngjin", path: [[19.1, 41.85], [19.35, 41.83], [19.59, 41.81]] },
        { force: "italy", formation: "Landing at Durrës", path: [[19.05, 41.22], [19.25, 41.27], [19.44, 41.31]] },
        { force: "italy", formation: "Landing at Vlorë", path: [[19.05, 40.5], [19.3, 40.48], [19.49, 40.47]] },
        { force: "italy", formation: "Landing at Sarandë", path: [[19.88, 39.97], [20.0, 39.87]] },
      ],
      battles: [
        {
          name: "Durrës",
          at: [19.44, 41.31],
          date: "1939-04-07",
          text: "Townspeople, gendarmes and a few troops under the gendarmerie commander Abaz Kupi beat back the first landing; after naval gunfire and a larger landing with small tanks, street fighting ended by nine o'clock. A party of some forty men also opposed the landing at Shëngjin.",
          source: `${FISCHER}, p. 22`,
        },
      ],
    },
    {
      date: "1939-04-08",
      source: `Albania less the four beachheads and the Durrës–Tirana road, which Italy held by the morning of 8 April (${FISCHER}, pp. 22, 26: the Italians moved inland in four columns and took Tirana that morning), drawn by hand round those places: approximate, about 5–10 km. The columns' arrows are schematic (${WIKI})`,
      front: { albania: [ALBANIA_8_APRIL], italy: ITALY_8_APRIL },
      moves: [
        { force: "italy", formation: "Column from Durrës to Tirana", path: [[19.44, 41.31], [19.62, 41.33], [19.82, 41.33]] },
        { force: "italy", formation: "Column toward Shkodër", path: [[19.59, 41.81], [19.55, 41.95], [19.51, 42.07]] },
        { force: "italy", formation: "Column toward Elbasan", path: [[19.82, 41.33], [19.95, 41.2], [20.08, 41.11]] },
        { force: "italy", formation: "Column toward Fier", path: [[19.49, 40.47], [19.5, 40.6], [19.56, 40.72]] },
      ],
      battles: [
        { name: "Tirana entered", at: [19.82, 41.33], date: "1939-04-08", kind: "occupation", text: "At about 10:30 Italian soldiers on motorcycles, followed by small tanks, entered the main square; the garrison had left its weapons in the garden of the Italian legation.", source: `${FISCHER}, p. 26` },
        { name: "Shkodër", at: [19.51, 42.07], date: "1939-04-08", text: "Shkodër surrendered in the evening after some twelve hours of fighting.", source: WIKI },
      ],
    },
    {
      date: "1939-04-12",
      source: `${GROUND}, drawn as Italy's once the assembly called by Ypi voted the union on 12 April (${FISCHER}, p. 36); no source gives a line for 9–11 April`,
      front: { italy: [ALBANIA_1939] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [],
  bases: [],
};

const scene: Scene = {
  id: "italian-invasion-of-albania",
  kind: "operational",
  forces: recordById("italian-invasion-of-albania")!.forces,
  sources: [
    { title: "Albania at War, 1939–1945", author: "Bernd J. Fischer", year: 1999, kind: "published", page: "pp. 21–26 (the invasion), 36 (the assembly of 12 April); read in the full text at archive.org (albaniawar45)" },
    { title: "Italian invasion of Albania", kind: "web", url: "https://en.wikipedia.org/wiki/Italian_invasion_of_Albania" },
    { title: "Albania in the Twentieth Century, A History, vol. I (Pearson, 2004), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Italian_invasion_of_Albania" },
  ],
  summary:
    "At 5:30 on Good Friday, 7 April 1939, some 22,000 Italian troops under General Alfredo Guzzoni, with some 400 aircraft, 300 small tanks and dozens of warships, attacked Albania's four ports at once: Durrës, Vlorë, Shëngjin and Sarandë (Fischer, pp. 21–22). They took Tirana the next morning, and on 12 April an assembly called in Tirana offered the crown to Victor Emmanuel III.",
  outcome:
    "Italian victory. Real fighting took place only at Durrës, where townspeople and gendarmes under Abaz Kupi held for a few hours, and at Shkodër; Italian cyclists were ambushed outside Vlorë (Fischer, p. 22). Italian propaganda claimed 12 dead in the whole invasion; Fischer thinks about 200 Italians may have been killed at Durrës alone and as many as 700 in all, and Albanian losses higher (p. 22). Wikipedia gives 160 Albanian dead and several hundred wounded, citing Pearson.",
  aftermath:
    "Albania was joined to Italy in a personal union under Victor Emmanuel III, with Shefqet Vërlaci as prime minister. King Zog, Queen Geraldine and their infant son had fled to Greece on 7 April. In October 1940 Italy invaded Greece from Albania.",
  phases: [
    { date: "1939-04-07", title: "The landings", text: "At 5:30 the Italians land at Durrës, Vlorë, Shëngjin and Sarandë. At Durrës the defenders beat back the first landing and hold until naval gunfire and small tanks break them; by nine o'clock resistance there is over. Queen Geraldine and the infant crown prince have left for the Greek border at 4 a.m.; Zog follows later in the day (Fischer, pp. 21–24)." },
    { date: "1939-04-08", title: "Tirana", text: "Moving inland in four columns, the Italians take Tirana in the morning, basically without a shot: at about 10:30 motorcyclists and small tanks enter the main square (Fischer, p. 26). Columns move on toward Shkodër, Fier and Elbasan; Shkodër surrenders in the evening (Wikipedia)." },
    { date: "1939-04-12", title: "Union with Italy", text: "An assembly of 159 notables called by Xhafer Ypi meets in Tirana (Fischer, p. 36), offers the crown to Victor Emmanuel III and makes Shefqet Vërlaci prime minister." },
  ],
  data,
};

export default scene;
