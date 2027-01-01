/*
  The July Putsch, 25–30 July 1934 (spec §11, "Operational"; plan Task 8e):
  the Austrian Nazis' coup in Vienna, in which Chancellor Dollfuss was
  killed, and the risings in the provinces that followed.

  The putschists held buildings and some towns for hours or days, never a
  front the map could draw, so the only ground shown is the Federal State's
  own (Austria's border of 1934). The fighting is shown as dated markers.
  Where our sources give a region's fighting no day of its own, its marker
  carries the putsch's whole span, 25–30 July, and the phase text says so.

  No headquarters are drawn: we found no source placing either side's
  command on a map for these days (the putsch's leadership sat in Munich,
  outside Austria; the government regrouped in Vienna).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { AUSTRIA_1934, PUTSCH_LAND } from "./geo/july-putsch";

const WIKI_EN = "Wikipedia, 'July Putsch'";
const WIKI_DE = "de.wikipedia, 'Juliputsch'";
const BAUER = "Bauer, 'Hitler und der Juliputsch 1934 in Österreich', Vierteljahrshefte für Zeitgeschichte 59 (2011)";
const GROUND = `Austria's border of 1934 (Natural Earth 1:50m, which matches it at this scale). The putschists held no ground the map can show: they held buildings and towns for hours or days (${WIKI_EN}; ${WIKI_DE})`;

const data: OperationalData = {
  bbox: { lon0: 9.5, lon1: 17.2, lat0: 46.3, lat1: 49.1 },
  land: PUTSCH_LAND,
  rivers: [],
  labels: [
    { text: "GERMANY", at: [11.0, 48.75], kind: "country" },
    { text: "CZECHOSLOVAKIA", at: [15.3, 49.0], kind: "country" },
    { text: "ITALY", at: [11.3, 46.45], kind: "country" },
    { text: "YUGOSLAVIA", at: [15.3, 46.4], kind: "country" },
    { text: "HUNGARY", at: [16.95, 47.2], kind: "country" },
    { text: "SWITZERLAND", at: [9.75, 46.6], kind: "country" },
    { text: "Upper Styria", at: [14.6, 47.45], kind: "region" },
    { text: "Carinthia", at: [13.9, 46.8], kind: "region" },
  ],
  cities: [
    { name: "Vienna", at: [16.37, 48.21], capital: true },
    { name: "Linz", at: [14.29, 48.31] },
    { name: "Graz", at: [15.44, 47.07] },
    { name: "Salzburg", at: [13.05, 47.8] },
    { name: "Innsbruck", at: [11.39, 47.27] },
    { name: "Klagenfurt", at: [14.31, 46.62] },
    { name: "Munich", at: [11.58, 48.14] },
    { name: "Passau", at: [13.46, 48.57] },
  ],
  phases: [
    {
      date: "1934-07-25",
      source: GROUND,
      front: { austria: [AUSTRIA_1934] },
      moves: [],
      battles: [
        {
          name: "Vienna: the Chancellery and RAVAG",
          at: [16.366, 48.208],
          date: "1934-07-25",
          kind: "occupation",
          text: "Shortly before 13:00 about 150 men of the SS-Standarte 89, in army uniforms, drive into the Chancellery courtyard and occupy the building without resistance; Dollfuss is shot and dies at about 15:45. At 13:00 an SS squad storms the RAVAG and forces out the false news of the government's resignation. The Chancellery's occupiers give up in the evening.",
          source: `${BAUER}, p. 193`,
        },
      ],
    },
    {
      date: "1934-07-26",
      source: `${GROUND}. Markers dated 25–30 July: the sources name the region's fighting but give it no day of its own. Kollerschlag: the night of 26–27 July`,
      front: { austria: [AUSTRIA_1934] },
      moves: [{ force: "austrian-nazis", formation: "Austrian Legion detachment from Bavaria", path: [[13.74, 48.66], [13.84, 48.61]] }],
      battles: [
        { name: "Upper Styria: Judenburg to Leoben", at: [15.09, 47.38], date: "1934-07-25", to: "1934-07-30" },
        { name: "Schladming and the Enns valley", at: [13.69, 47.39], date: "1934-07-25", to: "1934-07-30" },
        { name: "Deutschlandsberg district", at: [15.22, 46.81], date: "1934-07-25", to: "1934-07-30" },
        { name: "Radkersburg", at: [15.99, 46.69], date: "1934-07-25", to: "1934-07-30" },
        { name: "Lavanttal and Lower Carinthia", at: [14.86, 46.75], date: "1934-07-25", to: "1934-07-30" },
        { name: "Pyhrn Pass", at: [14.31, 47.63], date: "1934-07-25", to: "1934-07-30" },
        { name: "Kollerschlag", at: [13.84, 48.61], date: "1934-07-26", to: "1934-07-27", text: "A detachment of the Austrian Legion, formed in Germany from Nazi refugees to march into Austria once the coup had succeeded, crosses from Bavaria and attacks the customs and gendarmerie posts.", source: `${WIKI_EN} (the attack); ${BAUER}, p. 211 (the Legion)` },
        { name: "Lamprechtshausen", at: [12.95, 47.99], date: "1934-07-25", to: "1934-07-30" },
      ],
    },
    {
      date: "1934-07-30",
      source: GROUND,
      front: { austria: [AUSTRIA_1934] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [],
  bases: [],
};

const scene: Scene = {
  id: "july-putsch",
  kind: "operational",
  forces: recordById("july-putsch")!.forces,
  sources: [
    { title: "Hitler und der Juliputsch 1934 in Österreich", author: "Kurt Bauer", year: 2011, kind: "published", page: "Vierteljahrshefte für Zeitgeschichte 59, no. 2, pp. 193–227: pp. 193–194 (the Chancellery, the RAVAG, the rising put down by 28 July, about 220 dead), 211 (the Austrian Legion); read in the IfZ's online archive (heftarchiv/2011_2.pdf)" },
    { title: "July Putsch", kind: "web", url: "https://en.wikipedia.org/wiki/July_Putsch" },
    { title: "Elementar-Ereignis (Bauer, 2003), Der Putsch (Jagschitz, 1976) and Die Kämpfe in Österreich im Juli 1934 (Etschmann, 1984), as cited by Wikipedia", kind: "web", url: "https://de.wikipedia.org/wiki/Juliputsch" },
    { title: "Juliputsch", kind: "web", url: "https://de.wikipedia.org/wiki/Juliputsch" },
  ],
  summary:
    "On 25 July 1934 about 150 men of the SS-Standarte 89, most of them former Austrian soldiers dismissed for Nazi activity and dressed in army uniforms, forced their way into the Federal Chancellery in Vienna and shot Chancellor Engelbert Dollfuss, who died of his wounds there; another group seized the RAVAG radio station and broadcast that Dollfuss had handed power to Anton Rintelen, the signal for Nazis across Austria to rise. Fighting followed in Carinthia, Styria and Upper Austria, with smaller risings in Salzburg; Bauer has the rising put down by 28 July, other accounts by 30 July.",
  outcome:
    "The putsch failed. The rest of the government escaped, the Chancellery was surrounded and its occupiers gave up that evening, and the Federal Army, Gendarmerie and Heimwehr put down the risings in the provinces by 28 July (Bauer 2011, p. 194; 30 July in other accounts), at a cost of about 220 dead. Mussolini moved troops to the Austrian border and warned Hitler not to intervene.",
  aftermath:
    "Kurt Schuschnigg became chancellor. Military courts were set up on 26 July; some 4,000 Nazis were sentenced or interned and 13 were executed. Many fled to Germany or Yugoslavia. Hitler dissolved the Austrian Nazi Party's leadership on 3 August and Theo Habicht lost his posts. Sources disagree on the dead: Bauer's book of 2003, as cited by Wikipedia, counts 223 (111 putschists, 101 on the government side and 11 civilians), Jagschitz and Etschmann 270 (153 putschists, 104 on the government side and 13 civilians).",
  civilians:
    "Between 11 and 13 civilians were killed in the fighting (Bauer 2003 and Jagschitz and Etschmann, as cited by Wikipedia). The map shows only where the fighting was, never anything done to anyone.",
  phases: [
    { date: "1934-07-25", title: "The Chancellery and the radio", text: "Shortly before 13:00 the SS-Standarte 89 takes the Federal Chancellery on the Ballhausplatz without resistance; Dollfuss is shot and dies in the building at about 15:45 (Bauer 2011, p. 193). A second group holds the RAVAG radio station long enough to broadcast the false news of his resignation. The building is surrounded, and its occupiers surrender in the evening." },
    { date: "1934-07-26", title: "The risings in the provinces", text: "Nazis rise in Upper Styria between Judenburg and Leoben, in the Enns valley round Schladming, in the Deutschlandsberg and Radkersburg districts, in the Lavanttal and Lower Carinthia, at the Pyhrn Pass and in the Mühlviertel, and in smaller numbers in Salzburg. On the night of 26–27 July a detachment of the Austrian Legion crosses from Bavaria at Kollerschlag and attacks the customs and gendarmerie posts. Most regional markers carry the putsch's whole span: our sources give their fighting no day of its own." },
    { date: "1934-07-30", title: "Put down", text: "By 28 July, in Bauer's account (2011, p. 194), or 30 July in others, the Federal Army, the Gendarmerie and the Heimwehr have put down the last risings; many putschists flee across the borders to Yugoslavia and Germany." },
  ],
  data,
};

export default scene;
