import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { MAX_STATS, isStatKey } from "./rules";

/* Shared request parsing for the /api/game/* routes. */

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

export function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export function zodMessage(err: z.ZodError) {
  const issue = err.issues[0];
  if (!issue) return "Invalid body.";
  return issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message;
}

/** Reads a JSON body of at most `maxBytes`. Returns a 400/413 Response on failure. */
export async function readJson(req: NextRequest, maxBytes = 128 * 1024): Promise<unknown | Response> {
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > maxBytes) return bad(`The request body is over ${Math.round(maxBytes / 1024)} KB.`, 413);
  const text = await req.text().catch(() => null);
  if (text === null) return bad("Couldn't read the request body.");
  if (new TextEncoder().encode(text).length > maxBytes) return bad(`The request body is over ${Math.round(maxBytes / 1024)} KB.`, 413);
  try {
    return JSON.parse(text);
  } catch {
    return bad("The request body must be JSON.");
  }
}
