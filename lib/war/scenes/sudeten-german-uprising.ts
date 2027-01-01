/*
  The Sudeten German uprising, September–October 1938 (spec §11,
  "Operational"; plan Task 8e): the riots and armed rising of 12–14
  September, the Sudetendeutsches Freikorps' raids from Germany from 17
  September, and the Aš salient given up on 28 September.

  Ground: Czechoslovakia's; from 22 September the northern part of the Aš
  salient round Aš itself, which Czechoslovak troops had left on 21–22
  September and Freikorps units entered that night (Broszat, VfZ 9 (1961),
  pp. 43–44); from 28 September the whole salient, after the withdrawal from
  Libá and Sorkov to Františkovy Lázně. Both outlines are drawn by hand and
  approximate. Other places the Freikorps held for hours or days
  are markers, not ground. The German army's occupation of the ceded
  borderland from 1 October is not shown as the Freikorps' ground: it was
  not theirs, and the record's forces are the Freikorps and Czechoslovakia.

  No headquarters are drawn: the Freikorps' command sat at Bayreuth, off the
  map, and we found no source placing a Czechoslovak command post in these
  weeks.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { AS_NORTH, AS_SALIENT, CZECHOSLOVAKIA_1938, CZECHOSLOVAKIA_WITHOUT_AS, CZECHOSLOVAKIA_WITHOUT_AS_NORTH, SUDETEN_LAND } from "./geo/sudeten-german-uprising";

const WIKI_EN = "Wikipedia, 'Sudeten German uprising'";
const WIKI_CS = "cs.wikipedia, 'Sudetoněmecké povstání' (citing Hruška 2013, Šrámek 2008 and Bružeňák and Macke 2017)";
const BROSZAT = "Broszat, 'Das Sudetendeutsche Freikorps', Vierteljahrshefte für Zeitgeschichte 9 (1961)";
const GROUND = "Czechoslovakia's border of 1938 (Natural Earth 1:50m, which matches it at this scale; clipped at the map's edges)";

const data: OperationalData = {
  bbox: { lon0: 11.8, lon1: 19.0, lat0: 48.5, lat1: 51.2 },
  view: { lon0: 11.8, lon1: 18.5, lat0: 48.5, lat1: 51.2 },
  land: SUDETEN_LAND,
  rivers: [],
  labels: [
    { text: "GERMANY", at: [12.6, 51.0], kind: "country" },
    { text: "GERMANY (former Austria)", at: [15.0, 48.6], kind: "country" },
    { text: "POLAND", at: [17.8, 51.0], kind: "country" },
    { text: "BOHEMIA", at: [14.2, 49.6], kind: "region" },
    { text: "MORAVIA", at: [16.8, 49.3], kind: "region" },
    { text: "Aš salient", at: [12.2, 50.3], kind: "region" },
  ],
  cities: [
    { name: "Prague", at: [14.42, 50.08], capital: true },
    { name: "Brno", at: [16.61, 49.2] },
    { name: "Ostrava", at: [18.29, 49.84] },
    { name: "Liberec", at: [15.06, 50.77] },
    { name: "Ústí nad Labem", at: [14.03, 50.66] },
    { name: "Cheb", at: [12.37, 50.08] },
    { name: "Karlovy Vary", at: [12.87, 50.23] },
    { name: "Plzeň", at: [13.38, 49.75] },
    { name: "Opava", at: [17.9, 49.94] },
    { name: "Dresden", at: [13.74, 51.05] },
  ],
  phases: [
    {
      date: "1938-09-12",
      source: GROUND,
      front: { czechoslovakia: [CZECHOSLOVAKIA_1938] },
      moves: [],
      battles: [
        { name: "Habartov", at: [12.55, 50.18], date: "1938-09-13", kind: "raid" },
        { name: "Bublava", at: [12.51, 50.37], date: "1938-09-13", kind: "raid" },
        { name: "Vejprty", at: [13.03, 50.49], date: "1938-09-13", kind: "raid" },
        { name: "Cheb", at: [12.37, 50.08], date: "1938-09-14" },
      ],
    },
    {
      date: "1938-09-17",
      source: GROUND,
      front: { czechoslovakia: [CZECHOSLOVAKIA_1938] },
      moves: [],
      battles: [
        { name: "Horní Malá Úpa", at: [15.82, 50.74], date: "1938-09-18", to: "1938-09-19", kind: "raid" },
        { name: "Bílá Voda", at: [16.99, 50.44], date: "1938-09-18", to: "1938-09-19", kind: "raid" },
        { name: "Masaryk hut (Šerlich)", at: [16.38, 50.32], date: "1938-09-20", to: "1938-09-21", kind: "raid", text: "On the night of 20–21 September the Masaryk hut, fitted out as a Czech signals station, is attacked and partly burnt down despite heavy machine-gun fire.", source: `${BROSZAT}, p. 43 n. 58 (a report of 21 September to the German Foreign Office)` },
        { name: "Petrovice", at: [13.98, 50.79], date: "1938-09-21", kind: "raid" },
      ],
    },
    {
      date: "1938-09-22",
      source: `${GROUND}; the northern part of the Aš salient round Aš, which the Czechoslovak troops left on 21–22 September and Freikorps units entered in the night to the 22nd (${BROSZAT}, pp. 43–44 and n. 64), cut by hand at about 50.18° N, north of Hazlov: approximate`,
      front: { czechoslovakia: [CZECHOSLOVAKIA_WITHOUT_AS_NORTH], freikorps: [AS_NORTH] },
      moves: [{ force: "freikorps", formation: "Freikorps from Selb into the Aš salient", path: [[12.13, 50.17], [12.16, 50.2], [12.19, 50.22]] }],
      battles: [
        { name: "Varnsdorf", at: [14.62, 50.91], date: "1938-09-22" },
        { name: "Vidnava", at: [17.18, 50.37], date: "1938-09-22", kind: "occupation" },
        { name: "Krnov", at: [17.7, 50.09], date: "1938-09-24" },
        { name: "Hazlov", at: [12.27, 50.16], date: "1938-09-24", text: "Hazlov, south of Aš, falls to the Freikorps and SS on the evening of 24 September.", source: WIKI_CS },
        { name: "Javorník district", at: [17.0, 50.39], date: "1938-09-25", kind: "occupation", text: "Czechoslovak troops have cleared this salient for strategic reasons; the Freikorps, backed by armed SS-Totenkopf units, occupies it without a fight. The same day two SS-Totenkopf battalions move into the Aš salient behind the Freikorps.", source: `${BROSZAT}, p. 46` },
        { name: "Libá", at: [12.22, 50.13], date: "1938-09-25", to: "1938-09-28" },
        { name: "Brandov", at: [13.39, 50.63], date: "1938-09-26", to: "1938-09-27" },
        { name: "Hardegg bridge", at: [15.86, 48.85], date: "1938-09-25", to: "1938-10-05" },
      ],
    },
    {
      date: "1938-09-28",
      source: `${GROUND}; the whole Aš salient, after the Czechoslovak group withdrew from Libá and Sorkov to Františkovy Lázně on 28 September (${WIKI_CS}), drawn by hand from the places named there: approximate`,
      front: { czechoslovakia: [CZECHOSLOVAKIA_WITHOUT_AS], freikorps: [AS_SALIENT] },
      moves: [{ force: "czechoslovakia", formation: "Czechoslovak group leaves the Aš salient", path: [[12.24, 50.18], [12.3, 50.14], [12.35, 50.12]] }],
      battles: [
        { name: "Libá", at: [12.22, 50.13], date: "1938-09-25", to: "1938-09-28" },
        { name: "Hardegg bridge", at: [15.86, 48.85], date: "1938-09-25", to: "1938-10-05" },
      ],
    },
  ],
  hqs: [],
  bases: [],
  civilians: [
    {
      kind: "refugees",
      name: "Flight from the borderland",
      at: [[15.06, 50.77], [14.9, 50.41], [14.42, 50.08]],
      date: "1938-09-12",
      to: "1938-10-31",
      text: "More than 200,000 people, most of them Czechs but also Jews and Sudeten German anti-fascists, fled the borderland for the interior for fear of the Nazis. The route is schematic: people left from every part of the borderland.",
      source: "Suchánek and Beneš, Mobilizace ve fotografii (2018), p. 50, as cited by Wikipedia, 'Sudeten German uprising'",
    },
  ],
};

const scene: Scene = {
  id: "sudeten-german-uprising",
  kind: "operational",
  forces: recordById("sudeten-german-uprising")!.forces,
  sources: [
    { title: "Das Sudetendeutsche Freikorps", author: "Martin Broszat", year: 1961, kind: "published", page: "Vierteljahrshefte für Zeitgeschichte 9, no. 1, pp. 30–49: p. 32 n. 8 (the dead of 12–17 September), pp. 43–44 (the Aš salient, the Masaryk hut), p. 46 (Javorník); read in the IfZ's online archive (heftarchiv/1961_1.pdf)" },
    { title: "Sudeten German uprising", kind: "web", url: "https://en.wikipedia.org/wiki/Sudeten_German_uprising" },
    { title: "Boj o pohraničí (Hruška, 2013), Ve stínu Mnichova (Šrámek, 2008) and Mobilizace ve fotografii (Suchánek and Beneš, 2018), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Sudeten_German_uprising" },
    { title: "Sudetoněmecké povstání", kind: "web", url: "https://cs.wikipedia.org/wiki/Sudeton%C4%9Bmeck%C3%A9_povst%C3%A1n%C3%AD" },
  ],
  summary:
    "After Hitler's speech at Nuremberg on 12 September 1938, supporters of the Sudeten German Party rioted and then rose in arms across the Czech borderland; the state answered with martial law, troops and the State Defence Guard. From 17 September the Sudetendeutsches Freikorps, formed in Germany with SS, SA and Abwehr support, raided border posts and towns until the Munich Agreement.",
  outcome:
    "The rising was put down within days; the Freikorps' raids went on until the Munich Agreement of 30 September 1938 handed the borderland to Germany, whose army occupied it from 1 October. By Köchling's report of 1 October the Freikorps carried out 164 successful and 75 failed actions, losing 52 dead, 65 wounded and 19 missing; it took 2,029 prisoners. The Czechoslovak security forces lost 95 dead (Šrámek, as cited by Wikipedia).",
  aftermath:
    "Czechoslovakia mobilised on 23 September, then accepted the Munich terms. The Czechoslovak authorities withdrew from the borderland from 1 October; Freikorps violence went on into October, the last incident reported on 31 October at Moravská Chrastová. In March 1939 Germany occupied the rest of the Czech lands.",
  civilians:
    "Civilians were among those killed, but the number cannot be determined (Suchánek and Beneš, as cited by Wikipedia); the Prague interior ministry counted 27 people killed in local shootings between 12 and 17 September, 11 of them Sudeten Germans (Broszat, p. 32 n. 8). More than 200,000 people, mostly Czechs but also Jews and Sudeten German anti-fascists, fled the borderland. The map shows their flight with a schematic route and the places fought over; it shows nothing done to anyone.",
  phases: [
    { date: "1938-09-12", title: "Riots and the rising", text: "After Hitler's speech on the evening of 12 September, violence against Czechs, Jews and Sudeten German anti-fascists spreads through the borderland. Martial law is declared that night in the worst-hit districts. On 13 September gendarmerie posts are attacked at Habartov and Bublava and police disarmed at Vejprty; on the 14th a search of two hotels in Cheb ends in a shoot-out. By the 14th the rising is largely put down; Prague counts 27 dead in the shootings up to the 17th (Broszat, p. 32 n. 8)." },
    { date: "1938-09-17", title: "The Freikorps", text: "Henlein proclaims the Sudetendeutsches Freikorps, formed in Germany. Its groups cross the border at night to attack customs and gendarmerie posts: Nové Domy near Aš, Bílá Voda, Horní Malá Úpa, Petrovice and many more; on the night of 20–21 September they attack the Masaryk hut in the Orlické hory (Broszat, p. 43 n. 58)." },
    { date: "1938-09-22", title: "Fighting along the whole border", text: "Czechoslovak troops leave the north of the Aš salient on 21–22 September, and in the night Freikorps units enter Aš (Broszat, pp. 43–44). On 22 September fighting breaks out again almost everywhere along the border; the Freikorps occupies Vidnava, and at Varnsdorf, where a Freikorps train arrives, the State Defence Guard falls back under the cover of Czechoslovak tanks; mobile units with tanks and armoured cars later restore order in the Šluknov area. Czechoslovakia mobilises on the 23rd and pulls its army back to the fortified line. Freikorps and SS units push on into the Aš salient: Hazlov is taken on the evening of the 24th and Libá is fought over from the 25th. On the 25th the Freikorps and SS-Totenkopf units occupy the Javorník salient, cleared by the Czechoslovak army, without a fight (Broszat, p. 46)." },
    { date: "1938-09-28", title: "The Aš salient; Munich", text: "On 28 September the Czechoslovak group withdraws from Libá and Sorkov, the last of the Aš salient, to Františkovy Lázně. In the early hours of 30 September the Munich Agreement is signed and the Freikorps' order No. 30 ends its fighting; the German army begins to occupy the borderland on 1 October." },
  ],
  data,
};

export default scene;
