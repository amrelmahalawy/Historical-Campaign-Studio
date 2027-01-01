/*
  The Greco-Italian War, 28 October 1940 – 23 April 1941 (spec §11,
  "Operational"; plan Task 8i1).

  Ground: Albania (Italian) and Greece on 28 October. The Italian bridgehead
  over the Kalamas on 8 November, the Greek ground in Albania on 22 November
  and 8 December are drawn by hand round the places Playfair and Wikipedia
  name as taken by those dates: approximate, about 10 km. From 10 January the
  line is Playfair's Map 23 ("The Balkans February 1941"), traced from the
  copy read (fit error about 7 km), with one change: Map 23's line passes just
  south of Klisura, which Playfair's text (p. 333) has the Greeks take by
  10 January, so the line is drawn just north of it; west of 19.8°E it is
  run to the coast north of Himara, taken on 22 December (Wikipedia). On
  23 April only Albania is drawn: the Greek armies had surrendered and German
  troops, not a party to this record, held northern Greece (see the Battle of
  Greece). Arrows are schematic.

  No headquarters are drawn: the sources read place none on a date.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import {
  GI_ALBANIA,
  GI_GREECE,
  GI_GREECE_8_NOV,
  GI_GREEK_1941,
  GI_GREEK_22_NOV,
  GI_GREEK_8_DEC,
  GI_ITALIAN_1941,
  GI_ITALIAN_22_NOV,
  GI_ITALIAN_8_DEC,
  GI_ITALIAN_8_NOV,
  GI_LAND,
} from "./geo/greco-italian-war";

const PLAYFAIR = "Playfair, The Mediterranean and Middle East, vol. I (HMSO 1954)";
const WIKI = "Wikipedia, 'Greco-Italian War'";
const BORDERS = "Albania and Greece: Natural Earth's borders, which match those of 1940 here";

const data: OperationalData = {
  bbox: { lon0: 18.8, lon1: 23.5, lat0: 38.8, lat1: 41.8 },
  land: GI_LAND,
  rivers: [],
  labels: [
    { text: "Adriatic Sea", at: [19.1, 41.55], kind: "sea" },
    { text: "Ionian Sea", at: [19.3, 39.3], kind: "sea" },
    { text: "ALBANIA", at: [19.95, 41.0], kind: "country" },
    { text: "GREECE", at: [21.8, 39.6], kind: "country" },
    { text: "YUGOSLAVIA", at: [21.4, 41.6], kind: "country" },
    { text: "Epirus", at: [20.75, 39.45], kind: "region" },
    { text: "Pindus", at: [21.25, 40.0], kind: "region" },
  ],
  cities: [
    { name: "Tirana", at: [19.82, 41.33], capital: true },
    { name: "Durazzo", at: [19.45, 41.31] },
    { name: "Valona", at: [19.49, 40.47] },
    { name: "Berat", at: [19.95, 40.7] },
    { name: "Elbasan", at: [20.08, 41.11] },
    { name: "Pogradetz", at: [20.65, 40.9] },
    { name: "Koritsa", at: [20.78, 40.62] },
    { name: "Klisura", at: [20.19, 40.31] },
    { name: "Tepelene", at: [20.02, 40.3] },
    { name: "Argyrocastron", at: [20.14, 40.08] },
    { name: "Santa Quaranta", at: [20.0, 39.87] },
    { name: "Himara", at: [19.74, 40.1] },
    { name: "Leskovik", at: [20.6, 40.15] },
    { name: "Yannina", at: [20.85, 39.67] },
    { name: "Metsovon", at: [21.18, 39.77] },
    { name: "Florina", at: [21.41, 40.78] },
    { name: "Kastoria", at: [21.27, 40.52] },
    { name: "Larissa", at: [22.42, 39.64] },
    { name: "Salonika", at: [22.94, 40.64] },
  ],
  phases: [
    {
      date: "1940-10-28",
      source: `${BORDERS}. Arrows schematic, after ${PLAYFAIR}, p. 233 (the Kalamas; the Julia Division to within about 12 miles of the Metsovon Pass)`,
      front: { italy: [GI_ALBANIA], greece: [GI_GREECE] },
      moves: [
        { force: "italy", formation: "Italian advance in Epirus to the Kalamas", path: [[20.12, 39.84], [20.25, 39.7], [20.38, 39.57]] },
        { force: "italy", formation: "3rd (Julia) Alpini Division into the Pindus", path: [[20.75, 40.25], [20.95, 40.1], [21.08, 39.92]] },
      ],
      battles: [
        { name: "Pindus", at: [21.0, 40.05], date: "1940-10-28", to: "1940-11-13", text: "The Julia Alpini Division reached within about 12 miles of the Metsovon Pass; counter-attacked by Greek mountain troops, it was in full retreat by 7 November.", source: `${PLAYFAIR}, pp. 233–234; dates ${WIKI}` },
        { name: "Elaia–Kalamas", at: [20.6, 39.86], date: "1940-11-02", to: "1940-11-13", text: "In Epirus the Italians drove in the Greek covering forces and won a bridgehead over the Kalamas, but could not break the Greek line at Kalpaki.", source: `${PLAYFAIR}, p. 233; dates ${WIKI}` },
      ],
    },
    {
      date: "1940-11-08",
      source: `Greece less the Italian bridgehead over the Kalamas (${PLAYFAIR}, p. 233: 'by the 8th the Italian offensive had collapsed', p. 234), drawn by hand between the Albanian border and the river: approximate, about 10 km`,
      front: { italy: [GI_ITALIAN_8_NOV], greece: [GI_GREECE_8_NOV] },
      moves: [{ force: "greece", formation: "Greek counter-attack in the Pindus", path: [[21.2, 39.85], [21.05, 40.05], [20.88, 40.22]] }],
      battles: [],
    },
    {
      date: "1940-11-22",
      source: `Greek ground in Albania round Koritsa and Leskovik, both taken by the 22nd, with the Kalamas re-crossed and the enemy 'thrown almost entirely out of Epirus' (${PLAYFAIR}, p. 234), drawn by hand: approximate, about 10 km`,
      front: { italy: [GI_ITALIAN_22_NOV], greece: [GI_GREEK_22_NOV] },
      moves: [
        { force: "greece", formation: "Greek advance on Koritsa", path: [[21.2, 40.55], [21.0, 40.6], [20.85, 40.62]] },
        { force: "greece", formation: "Greek advance on Leskovik", path: [[20.7, 39.95], [20.66, 40.05], [20.61, 40.13]] },
      ],
      battles: [
        { name: "Koritsa", at: [20.78, 40.62], date: "1940-11-22", kind: "occupation", text: "The Greeks attacked on the whole front on 14 November and took Koritsa and Leskovik by the 22nd, gaining the lateral road south from Koritsa.", source: `${PLAYFAIR}, p. 234` },
      ],
    },
    {
      date: "1940-12-08",
      source: `Greek ground in Albania by the second week of December: Pogradetz, Santa Quaranta and Argyrocastron taken (${PLAYFAIR}, p. 333; days from ${WIKI}: 30 November, 6 and 8 December), drawn by hand: approximate, about 10 km`,
      front: { italy: [GI_ITALIAN_8_DEC], greece: [GI_GREEK_8_DEC] },
      moves: [
        { force: "greece", formation: "Greek advance on Pogradetz", path: [[20.8, 40.72], [20.72, 40.82], [20.67, 40.88]] },
        { force: "greece", formation: "Greek advance on Argyrocastron", path: [[20.35, 39.92], [20.22, 40.0], [20.15, 40.06]] },
        { force: "greece", formation: "Greek advance on Santa Quaranta", path: [[20.12, 39.72], [20.05, 39.8], [20.01, 39.86]] },
      ],
      battles: [
        { name: "Pogradetz", at: [20.65, 40.9], date: "1940-11-30", kind: "occupation", text: "Taken by the Greeks at the southern point of Lake Okhrida, securing their northern flank.", source: `${PLAYFAIR}, p. 333; date ${WIKI}` },
        { name: "Santa Quaranta", at: [20.0, 39.87], date: "1940-12-06", kind: "occupation", text: "The small port the Greeks wanted for supplies brought by sea through the Gulf of Corinth.", source: `${PLAYFAIR}, p. 333; date ${WIKI}` },
        { name: "Argyrocastron", at: [20.14, 40.08], date: "1940-12-08", kind: "occupation", text: "Taken by the Greeks on their main axis toward Tepelene and Valona.", source: `${PLAYFAIR}, p. 333; date ${WIKI}` },
        { name: "Himara", at: [19.74, 40.1], date: "1940-12-22", kind: "occupation", text: "Taken by the Greeks on the coast road north of Santa Quaranta.", source: WIKI },
      ],
    },
    {
      date: "1941-01-10",
      source: `${PLAYFAIR}, Map 23 ('The Balkans February 1941', the Greco-Italian front), traced (about 7 km); moved north of Klisura, taken by 10 January (p. 333), and run to the coast north of Himara (${WIKI})`,
      front: { italy: [GI_ITALIAN_1941], greece: [GI_GREEK_1941] },
      moves: [{ force: "greece", formation: "Greek attacks toward Tepelene", path: [[20.3, 40.22], [20.15, 40.22], [20.06, 40.26]] }],
      battles: [
        { name: "Klisura", at: [20.19, 40.31], date: "1941-01-10", kind: "occupation", text: "By 10 January Klisura had been captured, but Tepelene was still in Italian hands; elsewhere the Greeks had to halt to improve their communications.", source: `${PLAYFAIR}, p. 333` },
        { name: "Tepelene", at: [20.02, 40.3], date: "1941-02-13", text: "The Greeks attacked toward Tepelene from 13 February; after some success the operation had to be suspended.", source: `${PLAYFAIR}, pp. 336–337` },
      ],
    },
    {
      date: "1941-03-09",
      source: `${PLAYFAIR}, Map 23 (February 1941), as on 10 January; the spring offensive did not move the line (p. 337)`,
      front: { italy: [GI_ITALIAN_1941], greece: [GI_GREEK_1941] },
      moves: [{ force: "italy", formation: "Italian spring offensive in the central sector", path: [[19.98, 40.42], [20.1, 40.38], [20.2, 40.34]] }],
      battles: [
        { name: "Italian spring offensive", at: [20.12, 40.4], date: "1941-03-09", to: "1941-03-24", text: "A big Italian offensive against the central sector; it was not destined to succeed, but it ended Greek hopes of taking Valona. By mid-March 28 Italian divisions had been sent to Albania.", source: `${PLAYFAIR}, p. 337; dates ${WIKI}` },
      ],
    },
    {
      date: "1941-04-23",
      source: `Albania only (${BORDERS}). The Greek armies in Albania withdrew from 13 April and surrendered on 20 April, and again, including the Italians, on 23 April (German Campaigns in the Balkans, DA Pam 20-260, pp. 94–96); German troops then held northern Greece, so no Greek ground is drawn`,
      front: { italy: [GI_ALBANIA] },
      moves: [{ force: "greece", formation: "Greek First Army withdraws from Albania", path: [[20.35, 40.4], [20.55, 40.1], [20.8, 39.8]] }],
      battles: [
        { name: "Epirus Army surrenders", at: [21.18, 39.77], date: "1941-04-20", to: "1941-04-23", kind: "surrender", ref: "battle-of-greece", text: "Cut off by the German SS regiment at the Metsovon Pass on 20 April, the Greek commander offered to surrender his fourteen divisions to the Germans; at Mussolini's insistence a new surrender including the Italians was signed on 23 April.", source: "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260 (1953), pp. 94–96" },
      ],
    },
  ],
  hqs: [],
  bases: [
    { force: "greece", kind: "airfield", name: "Yannina", label: "RAF Yannina", at: [20.82, 39.7], from: "1940-11", to: "1941-04-20", source: `${PLAYFAIR}, p. 233 (No. 80 Squadron's fighters) and p. 336 (a Wing HQ formed there in February)` },
    { force: "greece", kind: "airfield", name: "Trikkala", label: "RAF Trikkala", at: [21.77, 39.55], from: "1940-11", to: "1941-04", source: `${PLAYFAIR}, p. 233 (No. 80 Squadron's fighters)` },
    { force: "greece", kind: "airfield", name: "Paramythia", label: "Paramythia strip", at: [20.5, 39.47], from: "1941-02", to: "1941-04", source: `${PLAYFAIR}, p. 336 (Blenheims moved forward to the landing strip in February)` },
    { force: "italy", kind: "airfield", name: "Tirana airfield", at: [19.72, 41.38], source: `${PLAYFAIR}, p. 336 (attacked on 12 February 1941)` },
    { force: "italy", kind: "airfield", name: "Durazzo airfield", at: [19.5, 41.25], source: `${PLAYFAIR}, p. 336 (attacked on 12 February 1941)` },
    { force: "italy", kind: "port", name: "Durazzo", at: [19.42, 41.32], source: `${PLAYFAIR}, p. 234 (the Italian supply ports Durazzo and Valona, of low capacity)` },
    { force: "italy", kind: "port", name: "Valona", at: [19.46, 40.46], source: `${PLAYFAIR}, p. 234 (the Italian supply ports Durazzo and Valona, of low capacity)` },
  ],
};

const scene: Scene = {
  id: "greco-italian-war",
  kind: "operational",
  forces: recordById("greco-italian-war")!.forces,
  sources: [
    { title: "The Mediterranean and Middle East, vol. I", author: "I. S. O. Playfair et al. (HMSO)", year: 1954, kind: "official", page: "pp. 227–234, 333–337; Map 23; read on HyperWar (UK-Med-I)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/" },
    { title: "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260", author: "US Department of the Army", year: 1953, kind: "official", page: "pp. 94–96; read on HyperWar", url: "https://www.ibiblio.org/hyperwar/ETO/East/Balkans/Campaigns/index.html" },
    { title: "Greco-Italian War", kind: "web", url: "https://en.wikipedia.org/wiki/Greco-Italian_War" },
  ],
  summary:
    "At 3 a.m. on 28 October 1940 the Italian Minister in Athens handed General Metaxas an ultimatum demanding strategic points in Greece; Metaxas rejected it, and Italian troops crossed from Albania at 6 a.m. (Playfair, p. 228). The Italians won a bridgehead over the Kalamas in Epirus, and the Julia Alpini Division pushed into the Pindus, but by 8 November the offensive had collapsed (pp. 233–234).",
  outcome:
    "Stalemate in Albania until the German invasion. The Greeks threw the Italians out of Epirus, took Koritsa, Pogradetz, Santa Quaranta, Argyrocastron and Klisura, and held a quarter of Albania through the winter; the Italian spring offensive of March 1941 failed (Playfair, pp. 234, 333, 337). Wikipedia gives Italian losses as 13,755 killed, 50,874 wounded, 3,914 missing and 21,153 taken prisoner, and Greek losses as 13,325 killed, 42,485 wounded, 1,237 missing and 1,531 prisoners.",
  aftermath:
    "Germany invaded Greece on 6 April 1941. The Greek First Army began withdrawing from Albania on 13 April, was cut off at the Metsovon Pass and surrendered on 20 April; a second surrender, including the Italians, followed on 23 April (DA Pam 20-260, pp. 94–96). Italy then occupied much of Greece alongside Germany and Bulgaria.",
  phases: [
    { date: "1940-10-28", title: "The Italian invasion", text: "Italian troops cross from Albania at 6 a.m. In Epirus they drive in the Greek covering forces toward the Kalamas; in the Pindus the Julia Division climbs toward the Metsovon Pass. Greece has only three divisions and part of a fourth mobilized (Playfair, pp. 227–228, 233)." },
    { date: "1940-11-08", title: "The offensive collapses", text: "The Italians hold a bridgehead over the Kalamas, but the Julia Division, within about 12 miles of the Metsovon Pass, is counter-attacked and by 7 November is in full retreat. By the 8th the Italian offensive has collapsed (Playfair, pp. 233–234). RAF Blenheims of No. 30 Squadron have flown from Eleusis since 4 November." },
    { date: "1940-11-22", title: "Koritsa", text: "From 14 November the Greeks attack along the whole front. By the 22nd they have taken Koritsa and Leskovik, re-crossed the Kalamas and thrown the Italians almost entirely out of Epirus (Playfair, p. 234)." },
    { date: "1940-12-08", title: "Into Albania", text: "The Greeks take Pogradetz at the southern point of Lake Okhrida, then Santa Quaranta and Argyrocastron (Playfair, p. 333); Himara on the coast falls on 22 December (Wikipedia). RAF bombers strike at Valona, Durazzo, Berat and Elbasan (p. 334)." },
    { date: "1941-01-10", title: "Klisura", text: "By 10 January the Greeks have taken Klisura, but Tepelene stays Italian; a Greek attack on it from 13 February has to be suspended (Playfair, pp. 333, 336–337). The front settles on the line of Playfair's Map 23." },
    { date: "1941-03-09", title: "The spring offensive", text: "With some 28 divisions now in Albania, the Italians attack in the central sector from 9 March. The offensive fails by 24 March, but Greek hopes of taking Valona are over (Playfair, p. 337; dates Wikipedia)." },
    { date: "1941-04-23", title: "Armistice", text: "After the German invasion of 6 April the Greek First Army withdraws from Albania from 13 April. Cut off at the Metsovon Pass, it surrenders to the Germans on 20 April, and on 23 April signs a new surrender including the Italians (DA Pam 20-260, pp. 94–96)." },
  ],
  data,
};

export default scene;
