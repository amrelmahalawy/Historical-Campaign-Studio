import { z } from "zod";
import { isStatKey, statOf } from "@/lib/profiles/rules";

/*
  Titles a member can show under their name (design section 13). Granted titles are
  given by staff; earned titles carry a rule and unlock on their own, and are kept once
  earned. Pure, so the rules can be tested without a database: lib/titles/sync.ts reads
  the facts and writes the grants.
*/

export type TitleRule =
  | { kind: "days_served"; days: number }
  | { kind: "medal_count"; count: number }
  | { kind: "holds_medal"; medalId: number }
  | { kind: "game_level"; gameId: number; level: number }
  | { kind: "game_stat"; gameId: number; stat: string; value: number };

export type RuleKind = TitleRule["kind"];

export const RULE_KINDS: { kind: RuleKind; label: string }[] = [
  { kind: "days_served", label: "Days since joining" },
  { kind: "medal_count", label: "Medals held" },
  { kind: "holds_medal", label: "Holds a given medal" },
  { kind: "game_level", label: "Level in a game" },
  { kind: "game_stat", label: "A game stat" }
];

/**
 * What the rules read about a member. `medalIds` lists their standing awards (revoked ones
 * left out), one entry per award; `games` is keyed by game id.
 */
export type TitleFacts = {
  joinedAt: Date | string;
  medalIds: number[];
  games: Record<number, { level: number; stats: Record<string, number> }>;
};

const whole = (label: string, max: number) =>
  z
    .number({ message: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(1, `${label} must be at least 1.`)
    .max(max, `${label} can be at most ${max.toLocaleString("en")}.`);

const Rule = z.discriminatedUnion(
  "kind",
  [
    z.strictObject({ kind: z.literal("days_served"), days: whole("Days", 36_500) }),
    z.strictObject({ kind: z.literal("medal_count"), count: whole("Medal count", 1000) }),
    z.strictObject({ kind: z.literal("holds_medal"), medalId: whole("Medal", 2_147_483_647) }),
    z.strictObject({ kind: z.literal("game_level"), gameId: whole("Game", 2_147_483_647), level: whole("Level", 100_000) }),
    z.strictObject({
      kind: z.literal("game_stat"),
      gameId: whole("Game", 2_147_483_647),
      stat: z.string().refine(isStatKey, "Stat names use lowercase letters, digits and underscores (up to 32)."),
      value: z
        .number({ message: "The value must be a number." })
        .int("The value must be a whole number.")
        .min(1, "The value must be at least 1.")
        .max(1e15, "That value is too large.")
    })
  ],
  { message: "Pick what the title is earned for." }
);

/** Check a rule from the database (jsonb), a form, or JSON text. */
export function parseRule(json: unknown): { ok: true; rule: TitleRule } | { ok: false; error: string } {
  let raw = json;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return { ok: false, error: "The rule isn't valid." };
    }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ok: false, error: "The rule isn't valid." };
  const r = Rule.safeParse(raw);
  if (!r.success) return { ok: false, error: r.error.issues[0]?.message || "The rule isn't valid." };
  return { ok: true, rule: r.data as TitleRule };
}

/**
 * Build a rule from the rule builder's fields (ruleKind, days, count, medalId, gameId, level,
 * stat, value). Unchecked: pass the result to parseRule. Shared by the form's live preview and
 * the server action, so both read the fields the same way.
 */
export function ruleFromForm(o: Record<string, unknown>): unknown {
  const num = (v: unknown) => (v === undefined || v === null || String(v).trim() === "" ? undefined : Number(v));
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : undefined);
  switch (o.ruleKind) {
    case "days_served":
      return { kind: "days_served", days: num(o.days) };
    case "medal_count":
      return { kind: "medal_count", count: num(o.count) };
    case "holds_medal":
      return { kind: "holds_medal", medalId: num(o.medalId) };
    case "game_level":
      return { kind: "game_level", gameId: num(o.gameId), level: num(o.level) };
    case "game_stat":
      return { kind: "game_stat", gameId: num(o.gameId), stat: str(o.stat), value: num(o.value) };
    default:
      return null;
  }
}

const DAY = 86_400_000;

/** Does the member meet the rule? Boundaries are inclusive: 365 days served meets "365 days". */
export function meets(rule: TitleRule, facts: TitleFacts, now: Date = new Date()): boolean {
  switch (rule.kind) {
    case "days_served": {
      const joined = new Date(facts.joinedAt).getTime();
      if (!Number.isFinite(joined)) return false;
      return Math.floor((now.getTime() - joined) / DAY) >= rule.days;
    }
    case "medal_count":
      return facts.medalIds.length >= rule.count;
    case "holds_medal":
      return facts.medalIds.includes(rule.medalId);
    case "game_level": {
      const g = Object.hasOwn(facts.games, rule.gameId) ? facts.games[rule.gameId] : undefined;
      return !!g && g.level >= rule.level;
    }
    case "game_stat": {
      const g = Object.hasOwn(facts.games, rule.gameId) ? facts.games[rule.gameId] : undefined;
      return !!g && statOf(g.stats, rule.stat) >= rule.value;
    }
  }
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

/** The rule in plain words, for staff and for the member: "Served 365 days". */
export function describe(rule: TitleRule, names?: { medals?: Map<number, string>; games?: Map<number, string> }): string {
  const game = (id: number) => names?.games?.get(id) ?? `game #${id}`;
  switch (rule.kind) {
    case "days_served":
      return `Served ${plural(rule.days, "day")}`;
    case "medal_count":
      return `Holds ${plural(rule.count, "medal")}`;
    case "holds_medal": {
      const name = names?.medals?.get(rule.medalId);
      return name ? `Holds the ${name}` : `Holds medal #${rule.medalId}`;
    }
    case "game_level":
      return `Level ${rule.level.toLocaleString("en")} in ${game(rule.gameId)}`;
    case "game_stat":
      return `${rule.value.toLocaleString("en")} ${rule.stat.replace(/_/g, " ")} in ${game(rule.gameId)}`;
  }
}

export type TitleForSync = { id: number; kind: "granted" | "earned"; rule: unknown; retired: boolean };

/**
 * Which earned titles to add for a member: in use, with a valid rule that the facts meet, and
 * not already held. Additions only. Sync never takes a title back: once earned it is kept, even
 * if the facts change later (a medal revoked, a profile corrected).
 */
export function earnedToGrant(titles: TitleForSync[], held: Iterable<number>, facts: TitleFacts, now: Date = new Date()): number[] {
  const have = new Set(held);
  const out: number[] = [];
  for (const t of titles) {
    if (t.kind !== "earned" || t.retired || have.has(t.id)) continue;
    const parsed = parseRule(t.rule);
    if (parsed.ok && meets(parsed.rule, facts, now)) out.push(t.id);
  }
  return out;
}
