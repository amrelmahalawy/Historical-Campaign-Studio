/*
  Identity tags by nation (design section 13). Pure: which style a member wears, and the
  lines stamped on it, laid out after the real WWII patterns. components/dog-tags.tsx draws them.

  Never stamped: religion or the faction. The US, British and Soviet originals carried
  religion and no army stamped its alliance; the member type has no field for either, so
  nothing a caller passes can put them there. The profile shows the faction beside the tags.
*/

export const TAG_STYLES = ["us", "de", "uk", "su", "jp", "fr", "it"] as const;
export type TagStyle = (typeof TAG_STYLES)[number];

export const TAG_STYLE_LABELS: Record<TagStyle, string> = {
  us: "United States: M1940 steel pair",
  de: "Germany: Erkennungsmarke",
  uk: "Britain: fibre discs",
  su: "Soviet Union: bakelite capsule",
  jp: "Japan: brass tag",
  fr: "France: split zinc oval",
  it: "Italy: piastrina"
};

/** What the tag is called, for screen readers. */
export const TAG_NAMES: Record<TagStyle, string> = {
  us: "US M1940 identity tags",
  de: "German Erkennungsmarke",
  uk: "British identity discs",
  su: "Soviet identity capsule",
  jp: "Japanese identity tag",
  fr: "French identity plate",
  it: "Italian piastrina"
};

export function isTagStyle(v: unknown): v is TagStyle {
  return typeof v === "string" && (TAG_STYLES as readonly string[]).includes(v);
}

/** Blood groups a member may pick for roleplay. */
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export function isBloodGroup(v: unknown): v is BloodGroup {
  return typeof v === "string" && (BLOOD_GROUPS as readonly string[]).includes(v);
}

/**
 * The style a member wears: the nearest unit up their chain (their own unit first, the
 * faction last) that has one. With none set, the fallback (US unless told otherwise).
 */
export function tagStyle(unitChain: { tag_style: string | null }[], factionFallback: TagStyle = "us"): TagStyle {
  for (const u of unitChain) if (isTagStyle(u.tag_style)) return u.tag_style;
  return factionFallback;
}

/** Characters per line each tag can take, from the size of the original and its stamping. */
export const TAG_WIDTH: Record<TagStyle, number> = { us: 18, de: 14, uk: 16, su: 24, jp: 12, fr: 16, it: 16 };

export type TagMember = {
  name: string;
  /** The service-record file number ("File 000001"). */
  fileNumber: number;
  rank?: string | null;
  unit?: string | null;
  bloodGroup?: string | null;
  enlisted?: Date | string | null;
};

/** The file number as each army wrote its numbers. */
export function serviceNumber(style: TagStyle, fileNumber: number): string {
  const n = String(Math.max(0, Math.trunc(fileNumber)));
  switch (style) {
    case "us":
      return n.padStart(8, "0"); // eight-digit army serial
    case "uk":
      return n.padStart(7, "0"); // seven-digit army number
    case "de":
    case "jp":
      return n; // roll number within the unit
    default:
      return n.padStart(6, "0"); // as on the file
  }
}

/** Strip to what a stamping die or a pencil in block capitals would make of it. */
function clean(s: string | null | undefined): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 .,'/\-+:#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function fit(s: string, width: number): string {
  return s.length <= width ? s : s.slice(0, width).replace(/[\s.,'/\-:]+$/, "");
}

const SHORT: Record<string, string> = {
  infantry: "INF",
  division: "DIV",
  regiment: "REGT",
  battalion: "BN",
  company: "CO",
  brigade: "BDE",
  armoured: "ARMD",
  armored: "ARMD",
  armour: "ARMD",
  armor: "ARMD",
  airborne: "ABN",
  artillery: "ARTY",
  cavalry: "CAV",
  engineer: "ENGR",
  engineers: "ENGR",
  marine: "MAR",
  marines: "MAR",
  panzer: "PZ",
  grenadier: "GREN",
  grenadiers: "GREN",
  parachute: "PARA",
  mechanized: "MECH",
  mechanised: "MECH",
  motorized: "MOT",
  motorised: "MOT",
  headquarters: "HQ",
  platoon: "PLT",
  group: "GP",
  squadron: "SQN",
  battery: "BTY",
  guards: "GDS",
  rifles: "RIF",
  rifle: "RIF",
  signals: "SIG",
  signal: "SIG",
  medical: "MED",
  reconnaissance: "RECON",
  fusiliers: "FUS",
  heavy: "HVY",
  light: "LT",
  tank: "TK",
  detachment: "DET",
  section: "SEC",
  regiments: "REGT",
  divisions: "DIV"
};
const DROP = new Set(["the", "of", "and", "de", "der", "des", "di", "du"]);

/** "1st Infantry Division" -> "1ST INF DIV"; German style dots it: "1.INF.DIV". */
export function unitAbbreviation(name: string | null | undefined, style: TagStyle): string {
  const words = (name ?? "").split(/\s+/).filter((w) => w && !DROP.has(w.toLowerCase()));
  const tokens = words.map((w) => {
    const ord = /^(\d+)(st|nd|rd|th)$/i.exec(w);
    if (ord) return style === "de" ? `${ord[1]}.` : `${ord[1]}${ord[2].toUpperCase()}`;
    return SHORT[w.toLowerCase()] ?? clean(w);
  });
  if (style !== "de") return clean(tokens.join(" "));
  let out = "";
  for (const t of tokens.filter(Boolean)) out += out === "" || out.endsWith(".") ? t : `.${t}`;
  return clean(out);
}

function yearOf(d: Date | string | null | undefined): number {
  const t = d ? new Date(d) : new Date();
  return Number.isFinite(t.getTime()) ? t.getUTCFullYear() : new Date().getUTCFullYear();
}

/**
 * The stamped (or, for the Soviet slip, pencilled) lines, uppercase, each within the tag's width.
 * - US: name; serial, tetanus year and blood type; rank; unit (always four lines).
 * - German: unit, roll number, blood group, stamped on both halves: the lines repeat.
 * - British: name, number, blood group (the same on both discs).
 * - Soviet: name, rank, unit, number on the slip.
 * - Japanese: unit and number.
 * - French: name, class year and blood group, unit, matricule.
 * - Italian: name, class year, unit, matricola.
 */
export function stampLines(style: TagStyle, member: TagMember): string[] {
  const w = TAG_WIDTH[style];
  const name = clean(member.name) || "UNKNOWN";
  const rank = clean(member.rank);
  const unit = unitAbbreviation(member.unit, style);
  const blood = isBloodGroup(member.bloodGroup) ? member.bloodGroup : null;
  const sn = serviceNumber(style, member.fileNumber);
  const year = yearOf(member.enlisted);
  const lines = (list: (string | null | false)[]) => list.filter((l): l is string => !!l).map((l) => fit(l, w));

  switch (style) {
    case "us": {
      const tetanus = `T${String(year % 100).padStart(2, "0")}`;
      return lines([name, [sn, tetanus, blood].filter(Boolean).join(" "), rank || "ENLISTED", unit || "UNASSIGNED"]);
    }
    case "de": {
      // German notation writes group O as zero.
      const half = lines([unit || "HCS", sn, blood && blood.replace(/^O/, "0")]);
      return [...half, ...half];
    }
    case "uk":
      return lines([name, sn, blood]);
    case "su":
      return lines([name, rank, unit, `NO. ${sn}`]);
    case "jp":
      return lines([unit || "HCS", sn]);
    case "fr":
      return lines([name, [`CL. ${year}`, blood && `GS ${blood}`].filter(Boolean).join(" "), unit, `MLE ${sn}`]);
    case "it":
      return lines([name, `CL. ${year}`, unit, `MATR. ${sn}`]);
  }
}
