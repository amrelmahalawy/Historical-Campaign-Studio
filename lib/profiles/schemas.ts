import { z } from "zod";
import { MAX_STATS, isStatKey } from "./rules";

/*
  Request schemas for the /api/game/* routes. Pure (no server-only imports),
  so they can be tested without Next or a database.
*/

export const ROBLOX_USER_ID = /^\d{1,20}$/;

export const robloxUserId = z
  .union([z.string(), z.number().int().nonnegative()])
  .transform(String)
  .pipe(z.string().regex(ROBLOX_USER_ID, "robloxUserId must be 1 to 20 digits."));

const delta = z.number().int("Deltas must be whole numbers.").min(-1_000_000).max(1_000_000);

export const BatchEntry = z.object({
  robloxUserId,
  xp: delta.optional(),
  // Stat names are checked on the raw object first: a JSON "__proto__" key is an own key
  // there, but would silently vanish once copied into a new object.
  stats: z
    .unknown()
    .refine((v) => typeof v === "object" && v !== null && !Array.isArray(v), { message: "stats must be an object.", abort: true })
    .refine((v) => Object.keys(v as object).length <= MAX_STATS, `At most ${MAX_STATS} stats per entry.`)
    .refine(
      (v) => Object.keys(v as object).every(isStatKey),
      "Stat names are 1 to 32 lowercase letters, digits or underscores, and not a reserved word."
    )
    .pipe(z.record(z.string(), delta))
    .optional()
});

export const BatchBody = z.object({
  entries: z.array(BatchEntry).min(1, "Send at least one entry.").max(50, "Send at most 50 entries per batch.")
});
