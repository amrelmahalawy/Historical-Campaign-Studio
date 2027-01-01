/**
 * The places, operations, battles and headquarters of the Soviet invasion
 * of Manchuria, August 1945, shared by the scenes soviet-invasion-of-manchuria
 * and soviet-japanese-war. Sources and pages are on each entry; "Glantz" is
 * August Storm (Leavenworth Papers 7, 1983), read in the archive.org scan.
 */
import type { CivilianMarker, FrontPhase, LonLat, SceneHq } from "../../types";

export const G = "Glantz, August Storm (Leavenworth Papers 7, 1983)";
export const CHRON = "Williams, Chronology 1941–1945 (CMH 1960)";

export const M_CITIES: { name: string; at: LonLat; capital?: boolean }[] = [
  { name: "Hsinking (Changchun)", at: [125.32, 43.88], capital: true },
  { name: "Mukden", at: [123.43, 41.8] },
  { name: "Harbin", at: [126.65, 45.75] },
  { name: "Kirin", at: [126.55, 43.84] },
  { name: "Tsitsihar", at: [123.95, 47.35] },
  { name: "Mutanchiang", at: [129.6, 44.58] },
  { name: "Hailar", at: [119.75, 49.2] },
  { name: "Chiamussu", at: [130.36, 46.8] },
  { name: "Wangyemiao", at: [122.05, 46.08] },
  { name: "Chihfeng", at: [118.96, 42.27] },
  { name: "Kalgan", at: [114.88, 40.82] },
  { name: "Peking", at: [116.4, 39.9] },
  { name: "Port Arthur", at: [121.25, 38.82] },
  { name: "Pyongyang", at: [125.75, 39.03] },
  { name: "Hamhung", at: [127.53, 39.92] },
  { name: "Chongjin", at: [129.78, 41.79] },
  { name: "Vladivostok", at: [131.9, 43.12] },
  { name: "Khabarovsk", at: [135.07, 48.48] },
  { name: "Blagoveshchensk", at: [127.53, 50.27] },
];

/** Each phase's operations (9, 15 and 20 August, 2 September). */
export const M_MOVES: FrontPhase["moves"][] = [
  [
    { force: "soviet-union", formation: "6th Guards Tank Army over the Khingan", path: [[117.4, 46.6], [119.3, 45.6], [120.92, 44.55]] },
    { force: "soviet-union", formation: "39th Army on Wangyemiao", path: [[118.3, 47.1], [120.2, 46.6], [121.6, 46.3], [122.05, 46.08]] },
    { force: "soviet-union", formation: "36th Army across the Argun", path: [[119.4, 50.4], [119.6, 49.8], [119.75, 49.3]] },
    { force: "soviet-union", formation: "Soviet-Mongolian Cav-Mech Group", path: [[112.3, 44.2], [113.6, 43.0], [114.6, 41.95]] },
    { force: "soviet-union", formation: "17th Army toward Chihfeng", path: [[116.0, 45.9], [117.0, 44.3], [118.3, 43.0]] },
    { force: "soviet-union", formation: "2nd Red Banner Army over the Amur", path: [[127.55, 50.35], [127.4, 49.9], [127.3, 49.4]] },
    { force: "soviet-union", formation: "15th Army up the Sungari", path: [[132.5, 47.9], [131.6, 47.3], [130.7, 46.95]] },
    { force: "soviet-union", formation: "1st Far Eastern Front on Mutanchiang", path: [[131.9, 44.9], [130.6, 44.75], [129.9, 44.6]] },
    { force: "soviet-union", formation: "25th Army into north-east Korea", path: [[131.0, 42.9], [130.6, 42.6], [130.35, 42.3]] },
  ],
  [
    { force: "soviet-union", formation: "6th Guards Tank Army toward Mukden", path: [[120.92, 44.55], [122.3, 43.6], [123.35, 41.9]] },
    { force: "soviet-union", formation: "6th Guards Tank Army toward Changchun", path: [[121.6, 44.9], [123.1, 44.8], [125.2, 43.95]] },
    { force: "soviet-union", formation: "17th Army to Chihfeng and the sea", path: [[118.3, 43.0], [118.96, 42.3], [119.0, 41.2], [119.75, 40.05]] },
    { force: "soviet-union", formation: "36th Army to Tsitsihar", path: [[121.0, 49.0], [122.7, 48.0], [123.9, 47.38]] },
    { force: "soviet-union", formation: "15th Army along the Sungari", path: [[130.7, 46.95], [129.55, 46.3], [126.9, 45.8]] },
    { force: "soviet-union", formation: "1st Far Eastern Front to Kirin", path: [[129.6, 44.5], [128.2, 43.4], [126.65, 43.84]] },
    { force: "soviet-union", formation: "Cav-Mech Group on Kalgan", path: [[114.6, 41.95], [114.85, 41.0]] },
  ],
  [
    { force: "soviet-union", formation: "6th Guards Tank Army by rail to Port Arthur", path: [[123.43, 41.7], [122.2, 40.0], [121.3, 38.9]] },
    { force: "soviet-union", formation: "25th Army south to the 38th parallel", path: [[129.5, 41.5], [127.6, 39.9], [126.6, 38.3]] },
    { force: "soviet-union", formation: "53rd Army to Kailu and Chinchou", path: [[121.9, 44.2], [121.2, 42.6], [121.1, 41.2]] },
  ],
  [],
];

/** Each phase's battles and events. */
export const M_BATTLES: FrontPhase["battles"][] = [
  [
    { name: "Hailar fortified region", at: [119.75, 49.2], date: "1945-08-09", to: "1945-08-18", text: "Bypassed by 36th Army and besieged; the last of the garrison, 3,827 men, surrendered on 18 August.", source: `${G}, pp. 98, 100, 106` },
    { name: "Hutou fortified region", at: [133.55, 45.98], date: "1945-08-09", to: "1945-08-18", text: "The town fell the day after the Ussuri crossing; the forts held until 18 August. The Soviets claim that 3,000 Japanese died in their defence.", source: `${G}, pp. 128–129` },
    { name: "Soviet troops enter Korea", at: [130.35, 42.3], date: "1945-08-12", kind: "occupation", source: `${CHRON}, p. 551` },
    { name: "Mutanchiang", at: [129.6, 44.58], date: "1945-08-14", to: "1945-08-16", text: "The headquarters of the First Area Army; 1st Red Banner Army cleared the city on the evening of 16 August.", source: `${G}, pp. 124–125` },
  ],
  [
    { name: "Wangyemiao", at: [122.05, 46.08], date: "1945-08-15", kind: "occupation", source: `${G}, p. 100` },
    { name: "Kanbao", at: [114.6, 41.85], date: "1945-08-15", to: "1945-08-17", text: "The Cavalry-Mechanised Group's southern column defeated three Inner Mongolian cavalry divisions and took 1,635 prisoners.", source: `${G}, p. 102` },
    { name: "Pokotu", at: [121.9, 48.77], date: "1945-08-15", to: "1945-08-17", source: `${G}, p. 106` },
    { name: "Mutanchiang", at: [129.6, 44.58], date: "1945-08-14", to: "1945-08-16", source: `${G}, p. 125` },
    { name: "Taonan", at: [122.8, 45.33], date: "1945-08-16", kind: "occupation", source: `${G}, p. 105` },
    { name: "Chiamussu", at: [130.36, 46.8], date: "1945-08-16", text: "Taken by 15th Army with an amphibious assault by the Amur Flotilla.", source: `${G}, p. 147` },
    { name: "Chihfeng", at: [118.96, 42.27], date: "1945-08-17", kind: "occupation", source: `${G}, p. 103` },
    { name: "Hailar fortified region", at: [119.75, 49.2], date: "1945-08-09", to: "1945-08-18", source: `${G}, p. 106` },
    { name: "Hutou fortified region", at: [133.55, 45.98], date: "1945-08-09", to: "1945-08-18", source: `${G}, p. 129` },
    { name: "Kwantung Army capitulates", at: [125.32, 43.88], date: "1945-08-18", kind: "surrender", text: "The emperor's cease-fire order went out on the evening of 14 August, but General Yamada at first contradicted it; the Japanese High Command announced the Kwantung Army's capitulation on 18 August, and talks with the Soviets opened on the 19th.", source: `${G}, p. 102` },
    { name: "Tsitsihar", at: [123.95, 47.35], date: "1945-08-19", kind: "occupation", source: `${G}, p. 106` },
    { name: "Sansing", at: [129.55, 46.3], date: "1945-08-19", kind: "occupation", source: `${G}, p. 147` },
    { name: "Chongjin", at: [129.78, 41.79], date: "1945-08-19", kind: "occupation", source: `${G}, p. 136` },
  ],
  [
    { name: "Harbin and Kirin", at: [126.65, 45.75], date: "1945-08-18", to: "1945-08-20", kind: "occupation", text: "Small detachments landed at the airfields of Harbin and Kirin on the 18th to arrange the Japanese garrisons' surrender; by the 20th forward detachments had joined them, and 15th Army arrived at Harbin on the Amur Flotilla's boats.", source: `${G}, p. 136` },
    { name: "Changchun", at: [125.32, 43.88], date: "1945-08-19", to: "1945-08-21", kind: "occupation", text: "Air-landed detachments reached the city on the 19th; 6th Guards Tank Army occupied it on the 21st.", source: `${G}, p. 104` },
    { name: "Mukden", at: [123.43, 41.8], date: "1945-08-19", to: "1945-08-21", kind: "occupation", text: "Air-landed detachments reached the city on the 19th; 6th Guards Tank Army occupied it on the 21st.", source: `${G}, p. 104` },
    { name: "Kalgan", at: [114.88, 40.85], date: "1945-08-18", to: "1945-08-21", text: "The Cavalry-Mechanised Group reached the outskirts on the 18th; the fortified region north-west of the city held out until the 21st.", source: `${G}, p. 102` },
    { name: "Tungning fortified region", at: [130.95, 44.05], date: "1945-08-09", to: "1945-08-26", text: "Held out from 9 August; the last strongpoint fell on 25 August, and 901 soldiers and auxiliaries were taken prisoner.", source: `${G}, p. 138` },
  ],
  [
    { name: "25th Army at the 38th parallel", at: [126.6, 38.3], date: "1945-08", kind: "occupation", source: `${G}, p. 137` },
    { name: "Kailu, Chaoyang and Fuhsin", at: [121.0, 42.3], date: "1945-09-01", kind: "occupation", source: `${G}, p. 103` },
  ],
];

export const M_HQS: SceneHq[] = [
  { force: "japan", unit: "Kwantung Army", name: "Kwantung Army headquarters, Hsinking", label: "Kwantung Army", at: [125.32, 43.88], from: "1945-08-08", to: "1945-08-19", source: `${G}, map 8 (p. 27); talks on the surrender opened on 19 August and air-landed troops reached the city that day (pp. 102, 104)` },
  { force: "japan", unit: "First Area Army", name: "First Area Army headquarters, Mutanchiang", label: "First Area Army", at: [129.62, 44.6], from: "1945-08-08", to: "1945-08-16", source: `${G}, map 8 (p. 27) and p. 124; the city fell on 16 August (p. 125)` },
  { force: "japan", unit: "Third Area Army", name: "Third Area Army headquarters, Mukden", label: "Third Area Army", at: [123.43, 41.82], from: "1945-08-08", to: "1945-08-18", source: `${G}, map 8 (p. 27); shown until the capitulation was announced on 18 August (p. 102)` },
  { force: "japan", unit: "4th Army", name: "4th Separate Army headquarters, Tsitsihar", label: "4th Army", at: [123.95, 47.37], from: "1945-08-08", to: "1945-08-18", source: `${G}, p. 26 and map 8 (p. 27); shown until the capitulation was announced on 18 August (p. 102)` },
  { force: "japan", unit: "3rd Army", name: "3rd Army headquarters, Yenchi", label: "3rd Army", at: [129.5, 42.9], from: "1945-08-08", to: "1945-08-18", source: `${G}, map 8 (p. 27); shown until the capitulation was announced on 18 August (p. 102)` },
  { force: "japan", unit: "30th Army", name: "30th Army headquarters, Meihokou", label: "30th Army", at: [125.68, 42.53], from: "1945-08-08", to: "1945-08-18", source: `${G}, map 8 (p. 27); shown until the capitulation was announced on 18 August (p. 102)` },
  { force: "japan", unit: "44th Army", name: "44th Army headquarters, Liaoyuan", label: "44th Army", at: [125.13, 42.9], from: "1945-08-08", to: "1945-08-18", source: `${G}, map 8 (p. 27); shown until the capitulation was announced on 18 August (p. 102)` },
  { force: "japan", unit: "34th Army", name: "34th Army headquarters, Hamhung", label: "34th Army", at: [127.53, 39.94], from: "1945-08-08", to: "1945-08-18", source: `${G}, p. 26 and map 8 (p. 27); shown until the capitulation was announced on 18 August (p. 102)` },
];

export const GEGENMIAO: CivilianMarker = {
  kind: "refugees",
  name: "Gegenmiao",
  at: [122.29, 45.92],
  date: "1945-08-14",
  text: "On 14 August a column of some 1,200 or more Japanese settlers fleeing Wangyemiao, nine in ten of them women and children, was attacked near the Gegenmiao lamasery by Soviet tanks and infantry. More than 1,000 were killed; about 110 to 150 survived. Position approximate.",
  source: "Japanese Wikipedia, '葛根廟事件' (time, numbers and position); Wikipedia, 'Gegenmiao massacre'",
};
