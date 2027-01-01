/*
  The S-Plan, the IRA's bombing and sabotage campaign in Britain, January
  1939 – March 1940 (spec §11, "Operational"; plan Task 8e).

  A thin record for an animated map: some 300 small attacks on power lines,
  post boxes, stations, cinemas and shops, no ground held and no front.
  The scene is the simplest honest one: the United Kingdom's ground, and
  the attacks that killed or injured people as dated markers of the kind
  "sabotage", each with its sourced text; the two London attacks of the
  spring share one "Central London" marker. Attacks on property with no one
  hurt are named in the phase text, not marked. The figures of the first
  six months are the Home Secretary's in the Commons on 24 July 1939
  (Hansard, vol. 350, cc. 1048–1051). Nothing is shown happening to anyone.

  No headquarters are drawn: the IRA's campaign was run from Ireland, off
  the map, and no source places a British command for it.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { SPLAN_LAND, UNITED_KINGDOM } from "./geo/s-plan";

const WIKI = "Wikipedia, 'S-Plan'";
const MCKENNA = "McKenna, The IRA Bombing Campaign Against Britain, 1939–40 (2016), as cited by Wikipedia";
const HANSARD = "HC Deb 24 July 1939, vol. 350 (the Home Secretary on the Prevention of Violence Bill)";
const GROUND = "The United Kingdom's ground (Natural Earth 1:50m). The IRA held no ground: its attacks were bombs left in public places and at power lines and post boxes";

const data: OperationalData = {
  bbox: { lon0: -6, lon1: 1, lat0: 50.5, lat1: 55.5 },
  land: SPLAN_LAND,
  rivers: [],
  labels: [
    { text: "Irish Sea", at: [-4.9, 53.6], kind: "sea" },
    { text: "North Sea", at: [0.4, 54.6], kind: "sea" },
    { text: "ENGLAND", at: [-1.4, 52.9], kind: "country" },
    { text: "WALES", at: [-3.7, 52.3], kind: "country" },
  ],
  cities: [
    { name: "London", at: [-0.13, 51.51], capital: true },
    { name: "Birmingham", at: [-1.9, 52.48] },
    { name: "Manchester", at: [-2.24, 53.48] },
    { name: "Liverpool", at: [-2.98, 53.41] },
    { name: "Coventry", at: [-1.51, 52.41] },
    { name: "Southampton", at: [-1.4, 50.9] },
    { name: "Belfast", at: [-5.93, 54.6] },
  ],
  phases: [
    {
      date: "1939-01-16",
      source: GROUND,
      front: { "united-kingdom": UNITED_KINGDOM },
      moves: [],
      battles: [
        { name: "Manchester", at: [-2.24, 53.48], date: "1939-01-16", kind: "sabotage", text: "One of the first day's bombs in Manchester killed a man, the only death of the campaign's first six months.", source: `${WIKI}, citing ${MCKENNA}; ${HANSARD}, cc. 1049–1050` },
        { name: "Central London: the Underground and Glasshouse Street", at: [-0.135, 51.512], date: "1939-02-04", to: "1939-06-24", kind: "sabotage", text: "On 4 February bombs in the left-luggage offices at Tottenham Court Road and Leicester Square stations seriously injured two people. On the evening of 24 June a bomb on the pavement in Glasshouse Street, off Piccadilly, injured four, one of whom lost an eye; another was found and made safe nearby, and one in an Oxford Circus lavatory was put in a bucket of water.", source: `${WIKI}, citing ${MCKENNA} (4 February); ${HANSARD}, c. 1050 (24 June)` },
        { name: "Liverpool cinemas", at: [-2.98, 53.41], date: "1939-05-05", kind: "sabotage", text: "Tear-gas bombs set off in two cinemas; 15 people were injured.", source: `${WIKI}, citing ${MCKENNA}` },
      ],
    },
    {
      date: "1939-07-26",
      source: GROUND,
      front: { "united-kingdom": UNITED_KINGDOM },
      moves: [],
      battles: [
        { name: "King's Cross and Victoria stations, London", at: [-0.124, 51.531], date: "1939-07-26", kind: "sabotage", text: "A bomb in the left-luggage office at King's Cross killed one man and badly injured 17 people; another at Victoria wounded five.", source: `${WIKI}, citing ${MCKENNA} and Bowyer Bell, The Secret Army (1997)` },
        { name: "Coventry, Broadgate", at: [-1.51, 52.408], date: "1939-08-25", kind: "sabotage", text: "A bomb left on a bicycle in Broadgate killed five people, among them 21-year-old Elsie Ansell, and injured about 70.", source: `${WIKI}, citing ${MCKENNA} and English, Armed Struggle (2003)` },
      ],
    },
    {
      date: "1940-02-07",
      source: GROUND,
      front: { "united-kingdom": UNITED_KINGDOM },
      moves: [],
      battles: [
        { name: "Oxford Street and the West End, London", at: [-0.14, 51.515], date: "1940-02-22", to: "1940-02-23", kind: "sabotage", text: "A bomb at an Oxford Street bus stop injured seven people on 22 February; two bombs in refuse bins in the West End injured 13 the next day.", source: `${WIKI}, citing ${MCKENNA}` },
      ],
    },
  ],
  hqs: [],
  bases: [],
};

const scene: Scene = {
  id: "s-plan",
  kind: "operational",
  forces: recordById("s-plan")!.forces,
  sources: [
    { title: "Prevention of Violence (Temporary Provisions) Bill, second reading", author: "House of Commons, HC Deb 24 July 1939, vol. 350", year: 1939, kind: "official", page: "cc. 1048–1051 (the S-Plan document; 127 attacks since January, 57 in London and 70 elsewhere; one man killed in Manchester and 55 injured; Glasshouse Street, 24 June)", url: "https://api.parliament.uk/historic-hansard/commons/1939/jul/24/prevention-of-violence-temporary" },
    { title: "S-Plan", kind: "web", url: "https://en.wikipedia.org/wiki/S-Plan" },
    { title: "The IRA Bombing Campaign Against Britain (McKenna, 2016), The Secret Army (Bowyer Bell, 1997) and Armed Struggle (English, 2003), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/S-Plan" },
  ],
  summary:
    "The S-Plan (sabotage plan) was the Irish Republican Army's campaign of bombing and sabotage in Britain, opened by its ultimatum and the explosions of 16 January 1939: some 300 attacks on power lines, post boxes, railway stations, cinemas, banks and shops in London, Birmingham, Manchester, Liverpool, Coventry and elsewhere.",
  outcome:
    "The campaign failed in its aims and faded out in March 1940. Mass arrests and the Prevention of Violence (Temporary Provisions) Act of July 1939, which allowed suspects to be deported to Ireland, broke up the IRA's units in Britain; the outbreak of war and internment in Ireland did the rest.",
  aftermath:
    "Peter Barnes and James McCormick (alias Richards), convicted of murder for the Coventry bomb, were hanged at Birmingham on 7 February 1940; by later accounts neither had planted it. The IRA also sought help from German intelligence in these years.",
  civilians:
    "About 300 attacks killed 10 people and injured 96 (the figures Wikipedia gives); the deadliest, at Coventry on 25 August 1939, killed five. By the Home Secretary's count on 24 July 1939 the first 127 attacks had killed one man and injured 55 (Hansard, vol. 350, cc. 1049–1050). The map marks the attacks that hurt people as dated sabotage markers with their sources; it never shows anything done to anyone.",
  phases: [
    { date: "1939-01-16", title: "The campaign opens", text: "Bombs explode at power stations and cables in London, Manchester and Birmingham; pylons are attacked the next day. Through the spring the IRA bombs Underground stations, aqueducts, Hammersmith Bridge, public lavatories, cinemas, hotels and, in June, hundreds of post boxes and post offices. On 24 July the Home Secretary tells the Commons there have been 127 attacks since January, 57 in London and 70 elsewhere, with one man killed and 55 people injured (Hansard, vol. 350, cc. 1049–1050)." },
    { date: "1939-07-26", title: "King's Cross and Coventry", text: "The bomb at King's Cross kills one man; Parliament passes the Prevention of Violence Act at the end of July. On 25 August a bomb in Coventry's Broadgate kills five people. After the outbreak of war the attacks fall off: a few in London and Southampton in November." },
    { date: "1940-02-07", title: "The executions; the end", text: "Barnes and McCormick are hanged at Birmingham Prison. Bombs in mailbags, bus stops and refuse bins in London and Birmingham follow in February and March; the last listed explosion is on 18 March 1940." },
  ],
  data,
};

export default scene;
