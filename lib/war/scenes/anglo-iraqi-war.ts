/*
  The Anglo-Iraqi War, 2–31 May 1941 (spec §11, "Operational"; plan Task 8i1).

  The ground is Iraq's (Rashid Ali's government) less what the British held: the Habbaniya cantonment, growing as the siege
  was broken and Falluja taken; the Basra–Shaibah area, where the troops from India had landed from 18 April; and Rutba
  fort on the desert road from Transjordan. The British areas are drawn by hand round the places Playfair (vol. II,
  ch. IX) names: approximate. The columns of the last advance on Baghdad are shown as arrows, not ground. The German and
  Italian aircraft at Mosul are shown as a base.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { IQ_BASRA, IQ_HABBANIYA_19_MAY, IQ_HABBANIYA_2_MAY, IQ_HABBANIYA_6_MAY, IQ_IRAQ, IQ_LAND, IQ_RUTBA } from "./geo/anglo-iraqi-war";

const PF = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const GROUND = `the frontier of Iraq (Natural Earth); the British-held areas drawn by hand round the places named in ${PF}, ch. IX: approximate`;

const data: OperationalData = {
  bbox: { lon0: 38.5, lon1: 48.6, lat0: 29, lat1: 37.4 },
  land: IQ_LAND,
  rivers: [],
  labels: [
    { text: "IRAQ", at: [42.2, 32.4], kind: "country" },
    { text: "SYRIA", at: [39.6, 35.6], kind: "country" },
    { text: "TURKEY", at: [41.0, 37.25], kind: "country" },
    { text: "IRAN", at: [47.4, 33.2], kind: "country" },
    { text: "SAUDI ARABIA", at: [42.5, 29.6], kind: "country" },
    { text: "TRANSJORDAN", at: [38.8, 31.6], kind: "country" },
    { text: "Persian Gulf", at: [48.3, 29.3], kind: "sea" },
    { text: "Euphrates", at: [41.6, 34.25], kind: "region" },
    { text: "Tigris", at: [44.0, 34.6], kind: "region" },
    { text: "Western Desert", at: [41.3, 32.3], kind: "region" },
  ],
  cities: [
    { name: "Baghdad", at: [44.36, 33.31], capital: true },
    { name: "Habbaniya", at: [43.57, 33.37] },
    { name: "Falluja", at: [43.78, 33.35] },
    { name: "Ramadi", at: [43.3, 33.42] },
    { name: "Rutba", at: [40.28, 33.03] },
    { name: "Basra", at: [47.81, 30.51] },
    { name: "Mosul", at: [43.13, 36.34] },
    { name: "Kirkuk", at: [44.39, 35.47] },
    { name: "Erbil", at: [44.01, 36.19] },
    { name: "Abu Kemal", at: [40.92, 34.45] },
  ],
  phases: [
    {
      date: "1941-05-02",
      source: `The Iraqi force on the plateau over Habbaniya on 30 April–2 May (${PF}, pp. 182–183); the Basra–Shaibah area held since 18 April (p. 179); ${GROUND}`,
      front: { iraq: [IQ_IRAQ, IQ_HABBANIYA_2_MAY, IQ_BASRA], allies: [IQ_HABBANIYA_2_MAY, IQ_BASRA] },
      moves: [],
      battles: [
        { name: "Habbaniya", at: [43.57, 33.37], date: "1941-05-02", to: "1941-05-05", kind: "air", text: "Before dawn on 2 May all the aircraft of the Flying Training School, with eight Wellingtons from Shaibah, attacked the Iraqi force on the plateau at 5 a.m.; the Iraqis shelled the airfield and cantonment. On the first day the school flew 193 sorties.", source: `${PF}, p. 183` },
      ],
    },
    {
      date: "1941-05-06",
      source: `The plateau vacated and Sin el Dhibban taken on 6 May (${PF}, p. 184); ${GROUND}`,
      front: { iraq: [IQ_IRAQ, IQ_HABBANIYA_6_MAY, IQ_BASRA], allies: [IQ_HABBANIYA_6_MAY, IQ_BASRA] },
      moves: [],
      battles: [
        { name: "Sin el Dhibban", at: [43.63, 33.42], date: "1941-05-06", text: "At dawn the Iraqis were found to have left part of the plateau, abandoning arms and equipment. The King's Own and the Levies, with close support from the Audaxes, turned the enemy out of Sin el Dhibban, taking twelve officers and over 300 other ranks prisoner.", source: `${PF}, p. 184` },
      ],
    },
    {
      date: "1941-05-13",
      source: `Rutba fort abandoned by the Iraqi police on the night of 10/11 May; the frontier crossed by Habforce on 13 May (${PF}, p. 187); ${GROUND}`,
      front: { iraq: [IQ_IRAQ, IQ_HABBANIYA_6_MAY, IQ_BASRA, IQ_RUTBA], allies: [IQ_HABBANIYA_6_MAY, IQ_BASRA, IQ_RUTBA] },
      moves: [{ force: "allies", formation: "Kingcol (Habforce)", path: [[38.75, 32.55], [39.5, 32.8], [40.2, 33.0]] }],
      battles: [
        { name: "Rutba", at: [40.28, 33.03], date: "1941-05-09", to: "1941-05-11", text: "Blenheims attacked Rutba from 9 May; an RAF armoured car detachment arrived outside it next day, and during the night the Iraqi police abandoned the fort. Habforce crossed the frontier on 13 May and reached Rutba that night.", source: `${PF}, p. 187` },
        { name: "German aircraft over Mosul", at: [43.15, 36.3], date: "1941-05-13", kind: "air", text: "German aircraft had been reported on Syrian airfields on 12 May; next day a German fighter was met over Mosul.", source: `${PF}, p. 188` },
      ],
    },
    {
      date: "1941-05-19",
      source: `Falluja taken on 19 May (${PF}, p. 189); ${GROUND}`,
      front: { iraq: [IQ_IRAQ, IQ_HABBANIYA_19_MAY, IQ_BASRA, IQ_RUTBA], allies: [IQ_HABBANIYA_19_MAY, IQ_BASRA, IQ_RUTBA] },
      moves: [
        { force: "allies", formation: "Kingcol, by Mujara", path: [[40.35, 33.05], [42.0, 33.0], [43.2, 33.15], [43.5, 33.3]] },
        { force: "allies", formation: "Levies and RAF armoured cars on Falluja", path: [[43.6, 33.44], [43.72, 33.41], [43.77, 33.37]] },
      ],
      battles: [
        { name: "Falluja", at: [43.78, 33.35], date: "1941-05-19", text: "After bombing through the morning and a last heavy attack at 2.45 p.m., Assyrian Levies crossed the open ground to the bridge; resistance was token, and about 300 of the enemy surrendered. There were no British casualties.", source: `${PF}, p. 189` },
        { name: "Iraqi counter-attack at Falluja", at: [43.8, 33.33], date: "1941-05-22", text: "The Iraqis made a surprisingly determined effort to retake Falluja with light tanks; a counter-attack by the Levies restored the position. The King's Own had nearly forty casualties.", source: `${PF}, p. 191` },
      ],
    },
    {
      date: "1941-05-28",
      source: `The advance on Baghdad, 27–30 May (${PF}, pp. 191–192): columns, shown as arrows; ${GROUND}`,
      front: { iraq: [IQ_IRAQ, IQ_HABBANIYA_19_MAY, IQ_BASRA, IQ_RUTBA], allies: [IQ_HABBANIYA_19_MAY, IQ_BASRA, IQ_RUTBA] },
      moves: [
        { force: "allies", formation: "Colonel Ferguson's northern column, by Taji", path: [[43.65, 33.43], [44.0, 33.6], [44.25, 33.5], [44.3, 33.4]] },
        { force: "allies", formation: "Brigadier Kingstone's southern column, by Khan Nuqta", path: [[43.82, 33.33], [44.05, 33.26], [44.25, 33.27]] },
      ],
      battles: [
        { name: "Kadhimain", at: [44.34, 33.38], date: "1941-05-28", to: "1941-05-29", text: "The northern column met slight opposition at Taji and was checked at Al Kadhimain, a sacred place that might not be bombarded.", source: `${PF}, p. 192` },
        { name: "The canals west of Baghdad", at: [44.27, 33.28], date: "1941-05-28", to: "1941-05-30", text: "The southern column was held twelve miles from Baghdad on 28 May, formed a bridgehead on the 29th and was held again short of the Washash Canal on the 30th.", source: `${PF}, p. 192` },
        { name: "Italian fighters at Mosul", at: [43.15, 36.3], date: "1941-05-27", kind: "air", text: "Twelve Italian C.R.42 fighters arrived at Mosul on 27 May to operate under German command; by the 28th Colonel Junck had only two Heinkels, four bombs and not one serviceable fighter.", source: `${PF}, p. 196` },
      ],
    },
    {
      date: "1941-05-31",
      source: `The Armistice of 31 May (${PF}, pp. 192–193); ${GROUND}`,
      front: { iraq: [IQ_IRAQ, IQ_HABBANIYA_19_MAY, IQ_BASRA, IQ_RUTBA], allies: [IQ_HABBANIYA_19_MAY, IQ_BASRA, IQ_RUTBA] },
      moves: [],
      battles: [
        { name: "Rashid Ali flees", at: [45.4, 33.9], date: "1941-05-30", kind: "surrender", text: "On the evening of 30 May word came that Rashid Ali and his chief supporters had crossed the Persian frontier.", source: `${PF}, p. 192` },
        { name: "Armistice", at: [44.33, 33.3], date: "1941-05-31", kind: "surrender", text: "An Iraqi flag of truce was received on the bridge over the Washash Canal at 4 a.m.; the Armistice terms were signed in the presence of the Ambassador. Hostilities were to cease, Ramadi to be vacated and German and Italian servicemen interned.", source: `${PF}, p. 192` },
      ],
    },
  ],
  hqs: [
    { force: "iraq", name: "Rashid Ali's National Defence Government, Baghdad", label: "Rashid Ali", kind: "command_post", at: [44.36, 33.33], from: "1941-05-02", to: "1941-05-30", source: `${PF}, pp. 178, 192 (seized power on 3 April; fled to Persia on 30 May)` },
    { force: "allies", name: "Air Headquarters Iraq, Habbaniya", label: "AHQ Iraq", kind: "command_post", at: [43.56, 33.38], from: "1941-05-02", to: "1941-05-31", source: `${PF}, pp. 179, 188 (Air Vice-Marshal Smart; Air Vice-Marshal D'Albiac from 18 May)` },
    { force: "allies", unit: "10th Indian Division", name: "10th Indian Division, Basra", label: "10 Ind Div", at: [47.81, 30.5], from: "1941-05-02", to: "1941-05-31", source: `${PF}, pp. 179, 186 (landed at Basra on 18 April; General Quinan in command from 8 May)` },
  ],
  bases: [
    { force: "allies", kind: "airfield", name: "Habbaniya", at: [43.56, 33.36], from: "1941-05-02", to: "1941-05-31", source: `${PF}, pp. 179, 181` },
    { force: "allies", kind: "airfield", name: "Shaibah", at: [47.67, 30.42], from: "1941-05-02", to: "1941-05-31", source: `${PF}, pp. 177, 179` },
    { force: "allies", kind: "port", name: "Basra", at: [47.85, 30.53], from: "1941-05-02", to: "1941-05-31", source: `${PF}, p. 179` },
    { force: "iraq", kind: "airfield", name: "Rashid (Hinaidi)", at: [44.47, 33.27], from: "1941-05-02", to: "1941-05-31", source: `${PF}, pp. 179, 184` },
    { force: "axis", kind: "airfield", name: "Mosul (Fliegerführer Irak)", label: "Mosul", at: [43.15, 36.3], from: "1941-05-13", to: "1941-05-31", source: `${PF}, pp. 188, 195–196 (German aircraft first met over Mosul on 13 May; the end is inferred from the Armistice)` },
  ],
  civilians: [
    { kind: "siege", name: "Habbaniya cantonment", at: [43.57, 33.38], date: "1941-05-02", to: "1941-05-06", text: "Some 9,000 civilians, European, Indian and Assyrian, including British women and children, lived in the cantonment under the Iraqi guns on the plateau until it was cleared on 6 May.", source: `${PF}, pp. 181–182, 184` },
  ],
};

const scene: Scene = {
  id: "anglo-iraqi-war",
  kind: "operational",
  forces: recordById("anglo-iraqi-war")!.forces,
  sources: [
    { title: "The Mediterranean and Middle East, vol. II", author: "I. S. O. Playfair et al. (HMSO)", year: 1956, kind: "official", page: "ch. IX, pp. 177–197 (read on HyperWar)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/UK-Med-2-9.html" },
    { title: "Farhud", kind: "web", url: "https://en.wikipedia.org/wiki/Farhud" },
  ],
  summary:
    "On 3 April 1941 Rashid Ali, backed by four officers known as the Golden Square, seized power in Baghdad; the pro-British Regent had fled. Britain landed troops from India at Basra from 18 April under the 1930 treaty, and on 30 April an Iraqi force occupied the plateau overlooking the RAF base at Habbaniya (Playfair, vol. II, pp. 178–182).",
  outcome:
    "British victory. The training aircraft of Habbaniya broke the siege, Habforce crossed the desert from Transjordan, Falluja fell on 19 May, and as the columns closed on Baghdad Rashid Ali fled to Persia; the Armistice was signed on 31 May. The German air detachment at Mosul came too late and too weak (Playfair, vol. II, pp. 183–196). The RAF lost 34 killed and 28 aircraft in May (p. 193).",
  aftermath:
    "The Regent returned to Baghdad on 1 June, and in the next few days there was serious rioting in the city (Playfair, vol. II, p. 193). In the Farhud of 1–2 June more than 180 Jews of Baghdad were killed, by some reports as many as 600 (Wikipedia). Habforce and the 10th Indian Division then moved from Iraq against Vichy Syria (Playfair, vol. II, p. 207).",
  phases: [
    { date: "1941-05-02", title: "Habbaniya", text: "The Iraqi force on the plateau grows to about a brigade. At 5 a.m. on 2 May the RAF attacks it from the air, and the Iraqi guns shell the cantonment and airfield (Playfair, vol. II, pp. 182–183)." },
    { date: "1941-05-06", title: "The siege broken", text: "After four days of air attack the Iraqis leave the plateau, and Sin el Dhibban is taken with over 300 prisoners (Playfair, vol. II, p. 184)." },
    { date: "1941-05-13", title: "Habforce", text: "Rutba falls on the night of 10/11 May and Habforce crosses the frontier from Transjordan on 13 May. The same day a German fighter is met over Mosul: the Luftwaffe's Fliegerführer Irak has arrived (Playfair, vol. II, pp. 187–188, 195)." },
    { date: "1941-05-19", title: "Falluja", text: "Kingcol reaches Habbaniya by the Mujara bridge on 18 May. Next day Falluja and its Euphrates bridge are taken; an Iraqi counter-attack on the 22nd is beaten off (Playfair, vol. II, pp. 188–191)." },
    { date: "1941-05-28", title: "On Baghdad", text: "Two columns advance on Baghdad, one by Taji to Kadhimain, one by Khan Nuqta to the canals west of the city (Playfair, vol. II, pp. 191–192)." },
    { date: "1941-05-31", title: "The Armistice", text: "Rashid Ali flees to Persia on 30 May and the Armistice is signed on the Washash Canal bridge early on 31 May (Playfair, vol. II, p. 192)." },
  ],
  data,
};

export default scene;
