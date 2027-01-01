import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";

/* Shared request parsing for the /api/game/* routes. */

export { BatchBody, BatchEntry, ROBLOX_USER_ID, robloxUserId } from "./schemas";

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
