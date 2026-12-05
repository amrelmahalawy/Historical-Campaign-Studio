import { z } from "zod";

/*
  A player's game profile: one per game, per Roblox user. The site is the
  source of truth; the game keeps a DataStore copy as a fallback. Pure, so
  it can be tested without a database.
*/

export type GameProfile = {
  level: number;
  xp: number;
  stats: Record<string, number>;
  unlocks: string[];
  loadout: Record<string, string>;
  extra: Record<string, unknown>;
};

export const DEFAULT_PROFILE: GameProfile = { level: 1, xp: 0, stats: {}, unlocks: [], loadout: {}, extra: {} };

export const MAX_PROFILE_BYTES = 65_536;
/** Versions are a Postgres integer. */
export const MAX_VERSION = 2_147_483_647;
export const MAX_STATS = 100;
export const MAX_UNLOCKS = 1000;
export const MAX_LOADOUT_SLOTS = 50;
export const STAT_KEY = /^[a-z0-9_]{1,32}$/;
/** Names that would reach Object.prototype if used as keys. Never stat names. */
const RESERVED = new Set(["__proto__", "constructor", "prototype"]);

export function isStatKey(key: string): boolean {
  return STAT_KEY.test(key) && !RESERVED.has(key);
}

/** A stat's value, reading only the object's own keys (never inherited ones). */
export function statOf(stats: Record<string, number>, key: string): number {
  return Object.hasOwn(stats, key) ? stats[key] : 0;
}

const MAX_NUMBER = 1e15;

const Profile = z.object({
  level: z.number().int("Level must be a whole number.").min(1, "Level must be at least 1.").max(100_000).default(1),
  xp: z.number().int("XP must be a whole number.").min(0, "XP can't be negative.").max(MAX_NUMBER).default(0),
  stats: z.record(z.string(), z.number().min(0, "Stats can't be negative.").max(MAX_NUMBER)).default({}),
  unlocks: z.array(z.string().min(1, "Unlock ids can't be empty.").max(64, "Unlock ids are at most 64 characters.")).default([]),
  loadout: z
    .record(z.string().min(1).max(32, "Loadout slot names are at most 32 characters."), z.string().max(64, "Loadout ids are at most 64 characters."))
    .default({}),
  extra: z.record(z.string(), z.unknown()).default({})
});

function issueText(issue: z.core.$ZodIssue): string {
  const where = issue.path.length ? `${issue.path.join(".")}: ` : "";
  return `${where}${issue.message}`;
}

export function profileBytes(profile: unknown): number {
  return new TextEncoder().encode(JSON.stringify(profile)).length;
}

function statNameError(key: string) {
  return `Stat name "${key.slice(0, 40)}" must be 1 to 32 lowercase letters, digits or underscores (and not a reserved word).`;
}

export function parseProfile(input: unknown): { ok: true; profile: GameProfile } | { ok: false; error: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "The profile must be a JSON object." };
  }
  // Check stat names on the raw input, before anything copies them into a new object.
  const rawStats = (input as Record<string, unknown>).stats;
  if (rawStats && typeof rawStats === "object" && !Array.isArray(rawStats)) {
    const rawKeys = Object.keys(rawStats);
    if (rawKeys.length > MAX_STATS) return { ok: false, error: `A profile can hold at most ${MAX_STATS} stats.` };
    const badRaw = rawKeys.find((k) => !isStatKey(k));
    if (badRaw !== undefined) return { ok: false, error: statNameError(badRaw) };
  }
  const parsed = Profile.safeParse(input);
  if (!parsed.success) return { ok: false, error: issueText(parsed.error.issues[0]) };
  const profile = parsed.data as GameProfile;

  const statKeys = Object.keys(profile.stats);
  if (statKeys.length > MAX_STATS) return { ok: false, error: `A profile can hold at most ${MAX_STATS} stats.` };
  const bad = statKeys.find((k) => !isStatKey(k));
  if (bad !== undefined) return { ok: false, error: statNameError(bad) };
  if (profile.unlocks.length > MAX_UNLOCKS) return { ok: false, error: `A profile can hold at most ${MAX_UNLOCKS} unlocks.` };
  if (Object.keys(profile.loadout).length > MAX_LOADOUT_SLOTS) {
    return { ok: false, error: `A loadout can have at most ${MAX_LOADOUT_SLOTS} slots.` };
  }
  const bytes = profileBytes(profile);
  if (bytes > MAX_PROFILE_BYTES) {
    return { ok: false, error: `The profile is ${Math.ceil(bytes / 1024)} KB; the limit is ${MAX_PROFILE_BYTES / 1024} KB.` };
  }
  return { ok: true, profile };
}

/** Adds xp and stat changes. Nothing goes below 0. Level is left alone (see levelFor). */
export function applyDelta(p: GameProfile, d: { xp?: number; stats?: Record<string, number> }): GameProfile {
  const stats = { ...p.stats };
  for (const [key, delta] of Object.entries(d.stats ?? {})) {
    if (RESERVED.has(key)) continue;
    stats[key] = Math.max(0, statOf(stats, key) + delta);
  }
  return { ...p, xp: Math.max(0, p.xp + (d.xp ?? 0)), stats };
}

/** Level 1 at 0 xp, 2 at 100, 3 at 400, 4 at 900: floor(sqrt(xp / 100)) + 1. */
export function levelFor(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}
