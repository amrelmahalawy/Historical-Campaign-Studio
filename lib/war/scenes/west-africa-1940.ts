/*
  West Africa, 23 September – 12 November 1940 (spec §11, "Operational";
  plan Task 8k): the failed attempt to win Dakar for General de Gaulle, and
  the Free French campaign that took Gabon from Vichy.

  Ground: the colonies as each declared (Roskill, vol. I, p. 319), from
  Natural Earth 1:50m countries (today's borders). Portuguese and Spanish
  Guinea and Liberia were neutral and are left unshaded. The Gabon lines are
  cut by hand round the places the American consular reports name as held by
  each side: approximate, some 30–80 km. The first days of the Gabon
  campaign and the names of its places come from Wikipedia only, and say so.
  Ships' tracks are schematic. No figure for Dakar's civilian dead is in the
  sources read, and the scene says that.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import * as F from "./geo/k-west-africa-fronts";
import * as G from "./geo/k-west-africa-ground";
import { WEST_AFRICA_LAND } from "./geo/west-africa-1940";

const ROSKILL = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const HANSARD = "Hansard, House of Commons, 8 October 1940, cc. 298–300 (the Prime Minister's statement)";
const FRUS = "Foreign Relations of the United States 1940, vol. II";
const WIKI = "Wikipedia, 'Battle of Gabon'";
const GROUND = `colonies as they had declared (${ROSKILL}, p. 319), from Natural Earth 1:50m countries (today's borders)`;

const BRITISH = [G.GAMBIA[0], G.SIERRA_LEONE[0], G.GOLD_COAST[0]];
const VICHY_WEST = G.FRENCH_WEST_AFRICA[0];

const data: OperationalData = {
  bbox: { lon0: -18, lon1: 15, lat0: -3, lat1: 17 },
  land: WEST_AFRICA_LAND,
  rivers: [],
  labels: [
    { text: "Atlantic Ocean", at: [-13.5, 3.5], kind: "sea" },
    { text: "Gulf of Guinea", at: [2.5, 2.0], kind: "sea" },
    { text: "SENEGAL", at: [-14.6, 15.2], kind: "country" },
    { text: "FRENCH SUDAN", at: [-5.5, 14.2], kind: "country" },
    { text: "FRENCH GUINEA", at: [-10.6, 10.7], kind: "country" },
    { text: "IVORY COAST", at: [-5.5, 7.2], kind: "country" },
    { text: "GOLD COAST", at: [-1.3, 7.6], kind: "country" },
    { text: "DAHOMEY", at: [2.2, 9.9], kind: "country" },
    { text: "NIGERIA", at: [7.2, 9.6], kind: "country" },
    { text: "CAMEROONS", at: [12.4, 5.4], kind: "country" },
    { text: "NIGER", at: [8.0, 15.4], kind: "country" },
    { text: "GABON", at: [12.0, -0.9], kind: "country" },
    { text: "LIBERIA", at: [-9.3, 6.5], kind: "country" },
  ],
  cities: [
    { name: "Dakar", at: [-17.44, 14.69] },
    { name: "Bathurst", at: [-16.58, 13.45] },
    { name: "Conakry", at: [-13.68, 9.54] },
    { name: "Freetown", at: [-13.23, 8.48] },
    { name: "Abidjan", at: [-4.03, 5.32] },
    { name: "Accra", at: [-0.2, 5.56] },
    { name: "Lagos", at: [3.39, 6.45] },
    { name: "Duala", at: [9.7, 4.05] },
    { name: "Libreville", at: [9.45, 0.39] },
    { name: "Lambaréné", at: [10.24, -0.7] },
    { name: "Port Gentil", at: [8.78, -0.72] },
  ],
  phases: [
    {
      date: "1940-09-23",
      source: `West African ${GROUND}. In Gabon the north round Bitam and Oyem is with the Free French from 6 September (${WIKI}): that line is approximate`,
      front: { vichy: [VICHY_WEST, F.VICHY_SEPTEMBER], allies: [...BRITISH, F.FREE_SEPTEMBER] },
      moves: [
        { force: "allies", formation: "Operation Menace, from Freetown", path: [[-13.6, 8.4], [-15.6, 9.6], [-17.6, 11.8], [-17.6, 14.1]] },
      ],
      battles: [
        {
          name: "Dakar",
          at: [-17.44, 14.66],
          date: "1940-09-23",
          to: "1940-09-25",
          text: "General de Gaulle's envoys are fired on and the forts open on the fleet at 10.51 a.m. on the 23rd. Two days of bombardment by Barham, Resolution, Australia and Devonshire fail to silence the batteries or the battleship Richelieu; on the 25th a submarine torpedoes Resolution, and the attempt is given up.",
          source: `${ROSKILL}, pp. 316–319 and map 26B (p. 318)`,
        },
        {
          name: "Landing near Rufisque",
          at: [-17.24, 14.72],
          date: "1940-09-23",
          text: "Between 5 and 6 p.m. a small landing from three Free French ships, meant for a beach some ten miles east of Dakar, is repulsed with a few casualties.",
          source: `${ROSKILL}, pp. 316–317. Roskill gives the distance and not the name: Rufisque, and the marker's position, are read from it`,
        },
      ],
    },
    {
      date: "1940-10-27",
      source: `Gabon on the American consul's report of 31 October: all of it with the Free French but Libreville, Port Gentil, Njolé and Lambaréné (${FRUS}, doc. 734, p. 642); the line round those towns is drawn by hand, approximate. Elsewhere the ${GROUND}`,
      front: { vichy: [VICHY_WEST, F.VICHY_OCTOBER], allies: [...BRITISH, F.FREE_OCTOBER] },
      moves: [
        { force: "allies", formation: "British and Free French to Duala", path: [[-13.4, 8.2], [-11.5, 5.6], [-7.5, 3.7], [-1.0, 3.9], [5.0, 3.6], [8.8, 3.6]] },
        { force: "allies", formation: "Column from the Cameroons", path: [[11.6, 2.9], [11.5, 1.9], [11.55, 0.8]] },
        { force: "allies", formation: "Column from the Middle Congo", path: [[12.9, -2.6], [11.9, -2.1], [11.0, -1.3]] },
      ],
      battles: [
        { name: "Free French at Duala", at: [9.7, 4.05], date: "1940-10-07", kind: "occupation", text: "A joint expedition under Admiral J. H. D. Cunningham in Devonshire leaves Freetown on 2 and 3 October; General de Gaulle's troops reach Duala, in the Cameroons, on the 7th.", source: `${ROSKILL}, pp. 319–320` },
        { name: "Mitzic", at: [11.55, 0.78], date: "1940-10-27", text: "The Vichy post at Mitzic falls to the column coming from the north.", source: `${WIKI} (web source only)` },
      ],
    },
    {
      date: "1940-11-08",
      source: `The coast from Port Gentil to Libreville, left to Vichy after Lambaréné (${WIKI}; ${FRUS}, docs. 734–737, pp. 642–643); the line is drawn by hand, approximate. Elsewhere the ${GROUND}`,
      front: { vichy: [VICHY_WEST, F.VICHY_NOVEMBER], allies: [...BRITISH, F.FREE_NOVEMBER] },
      moves: [
        { force: "allies", formation: "Leclerc and Koenig from Duala", path: [[9.4, 3.7], [8.9, 2.6], [8.9, 1.3], [9.35, 0.75]] },
      ],
      battles: [
        { name: "Lambaréné", at: [10.24, -0.7], date: "1940-11-05", kind: "surrender", text: "The Vichy garrison of Lambaréné, on the Ogooué, gives in. A Catholic priest serving as its chaplain is among the dead.", source: `Date: ${WIKI} (web source only); the priest: ${FRUS}, doc. 740, p. 644` },
        { name: "Submarine Poncelet", at: [8.45, -0.4], date: "1940-11-08", text: "A Walrus from Devonshire damages the Vichy submarine Poncelet, found by the sloop Milford; her captain gets the crew off and scuttles her off Port Gentil.", source: `${WIKI} (web source only); position approximate` },
        { name: "Libreville", at: [9.45, 0.39], date: "1940-11-10", kind: "occupation", text: "Free French troops landed in the Bay of Mondah take Libreville with air and naval support on 10 November; General Têtu is taken prisoner.", source: `${FRUS}, doc. 736, p. 643; the landing place: ${WIKI}` },
      ],
    },
    {
      date: "1940-11-12",
      source: `Gabon with Free France: Libreville taken on 10 November (${FRUS}, doc. 736, p. 643). Port Gentil gave in on 12 November (${WIKI}); the American consul has it entered on the 15th (doc. 737, p. 643). French West Africa stays with Vichy. The ${GROUND}`,
      front: { vichy: [VICHY_WEST], allies: [...BRITISH, G.WITH_GABON[0]] },
      moves: [],
      battles: [
        { name: "Port Gentil", at: [8.78, -0.72], date: "1940-11-12", kind: "surrender", text: "The last Vichy post in Gabon gives in without a fight. The date is Wikipedia's; the American consul reported the town entered on 15 November.", source: `${WIKI}; ${FRUS}, doc. 737, p. 643` },
      ],
    },
  ],
  hqs: [],
  bases: [
    { force: "vichy", kind: "port", name: "Dakar (naval base; the battleship Richelieu)", label: "Dakar", at: [-17.42, 14.68], source: `${ROSKILL}, pp. 316–319` },
    { force: "allies", kind: "port", name: "Freetown (base of the expedition)", label: "Freetown", at: [-13.22, 8.49], source: `${ROSKILL}, pp. 315–320` },
    { force: "allies", kind: "port", name: "Duala (General de Gaulle's base for Gabon)", label: "Duala", at: [9.68, 4.05], from: "1940-10-07", to: "1940-11-12", source: `${ROSKILL}, p. 320; ${WIKI}` },
  ],
};

const scene: Scene = {
  id: "west-africa-1940",
  kind: "operational",
  forces: recordById("west-africa-1940")!.forces,
  sources: [
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill (HMSO)", year: 1954, page: "pp. 308–320, map 26B", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
    { title: "Foreign Relations of the United States: Diplomatic Papers, 1940, vol. II (France), documents 724–740", author: "US Department of State", year: 1957, page: "pp. 637–644", url: "https://history.state.gov/historicaldocuments/frus1940v02", kind: "official" },
    { title: "War Situation, House of Commons debate", author: "Hansard", year: 1940, page: "8 October 1940, cc. 298–300", url: "https://api.parliament.uk/historic-hansard/commons/1940/oct/08/war-situation", kind: "official" },
    { title: "Battle of Gabon", author: "Wikipedia", url: "https://en.wikipedia.org/wiki/Battle_of_Gabon", kind: "web" },
  ],
  summary:
    "In the last days of August 1940 Chad, the Cameroons, the Middle Congo and Ubangi-Shari declared for General de Gaulle, while Senegal and the rest of French West Africa, and Gabon, stayed with Vichy. In September a British fleet took de Gaulle and his troops to Dakar in the hope that the port would come over to him. It did not, and three days of gunfire did not change that. The Free French turned to Gabon and by the middle of November held all of French Equatorial Africa.",
  outcome:
    "Dakar and French West Africa stayed with Vichy. Resolution was torpedoed and Cumberland damaged; the Vichy navy lost two submarines (Roskill; Hansard). Gabon fell to the Free French: Libreville was taken on 10 November and the last posts gave in within days.",
  aftermath:
    "Roskill notes that no German raider or submarine ever used Dakar against the Cape route, so that the expedition can be judged unnecessary in hindsight. French Equatorial Africa gave Free France a territory of its own and a base for its later operations towards Libya. In Gabon the governor, Masson, took his own life after the defeat (FRUS, doc. 740, p. 644).",
  civilians:
    "In Gabon the American consul reported no civilian hurt except a Catholic priest serving as chaplain at Lambaréné, and slight damage to the hospital at Libreville (FRUS 1940, vol. II, doc. 740, p. 644). Wikipedia says that part of the population crossed into Spanish Guinea. Dakar was a city under naval gunfire for three days; the official sources read for this map give no figure for its civilian dead, so none is given here.",
  phases: [
    { date: "1940-09-23", title: "Operation Menace at Dakar", text: "The fleet arrives off Dakar in mist on 23 September. De Gaulle's envoys and airmen are turned away, the coast batteries open fire at 10.51 a.m., and Cumberland is hit. An evening landing east of the town is repulsed. The governor-general rejects an ultimatum; bombardments follow on the 24th and 25th. After Resolution is torpedoed the commanders withdraw to Freetown (Roskill, vol. I, pp. 316–319)." },
    { date: "1940-10-27", title: "The Free French turn to Gabon", text: "De Gaulle's troops land at Duala on 7 October (Roskill, vol. I, p. 320). Columns from the Cameroons and the Middle Congo work through Gabon's forest: Mitzic falls on 27 October (Wikipedia), and on the 31st an American report leaves Vichy only Libreville, Port Gentil, Njolé and Lambaréné (FRUS 1940, vol. II, p. 642)." },
    { date: "1940-11-08", title: "Libreville", text: "Lambaréné capitulates on 5 November, and a Free French force from Duala lands in the Bay of Mondah, north of Libreville, on the night of the 7th or 8th (Wikipedia). The capital is taken on the 10th (FRUS 1940, vol. II, p. 643). French ships fight each other off the town: the Savorgnan de Brazza disables the Bougainville on the 9th (Wikipedia)." },
    { date: "1940-11-12", title: "French Equatorial Africa with Free France", text: "Port Gentil gives in, on 12 November by Wikipedia's account and by the 15th in the American report. Some 2,000 men had been engaged on each side; the Free French lost 16 dead and 40 wounded and the Vichy forces 25 dead and 60 wounded by the same report (FRUS 1940, vol. II, pp. 643–644). Other counts differ." },
  ],
  data,
};

export default scene;
