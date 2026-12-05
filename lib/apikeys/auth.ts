import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { one, query } from "@/lib/db";
import { flagshipGame } from "@/lib/games/data";
import { allow, hashKey, type RateWindow } from "./rules";

/*
  Authenticates a Roblox game server calling /api/game/*.

  Header: x-api-key: hcs_… (created in Dashboard → API keys). The key's
  SHA-256 is looked up among keys that aren't revoked, so a revoked key stops
  working on its next request. Each key has its own limit (requests a
  minute, default 1000, set in the dashboard). The count is kept in memory
  per site instance, so it is approximate when several instances serve
  traffic, but enough to stop a runaway script without a shared store.

  While GAME_API_KEY is set, that older single key is also accepted, at
  LEGACY_RATE_LIMIT a minute. It writes to the flagship game (see
  flagshipGame), or to the first game when no game qualifies as flagship.
*/

export type GameCaller = { keyId: number | null; gameId: number };

const LEGACY_RATE_LIMIT = 1000;

const windows = new Map<string, RateWindow>();
const touched = new Map<number, number>();

function json(status: number, error: string, headers?: Record<string, string>) {
  return NextResponse.json({ error }, { status, headers });
}

const digest = (s: string) => createHash("sha256").update(s).digest();

function legacyKeyMatches(given: string) {
  const expected = process.env.GAME_API_KEY;
  if (!expected) return false;
  // Both sides are 32-byte digests, so the compare is constant-time and length doesn't leak.
  return timingSafeEqual(digest(given), digest(expected));
}

/** The legacy key's game: the flagship (first released, else early-access, game with a Roblox link), else the first game. */
async function legacyGameId(): Promise<number | null> {
  const flagship = await flagshipGame();
  if (flagship) return flagship.id;
  const first = await one<{ id: number }>("SELECT id FROM games ORDER BY position, id LIMIT 1");
  return first?.id ?? null;
}

function rateLimited(bucket: string, limit: number): Response | null {
  const now = Date.now();
  const r = allow(windows.get(bucket), now, limit);
  windows.set(bucket, r.window);
  if (windows.size > 10_000) windows.clear();
  if (r.ok) return null;
  return json(429, `Too many requests for this key. Try again in ${r.retryAfterSec} seconds.`, {
    "Retry-After": String(r.retryAfterSec)
  });
}

/** Records when a key was last used, at most once a minute per key. */
async function touch(keyId: number) {
  const now = Date.now();
  if (now - (touched.get(keyId) ?? 0) < 60_000) return;
  touched.set(keyId, now);
  try {
    await query(
      "UPDATE api_keys SET last_used_at = now() WHERE id = $1 AND (last_used_at IS NULL OR last_used_at < now() - interval '1 minute')",
      [keyId]
    );
  } catch (err) {
    console.error("Couldn't record API key use:", err);
  }
}

export async function authenticateGame(req: NextRequest): Promise<GameCaller | Response> {
  const given = req.headers.get("x-api-key")?.trim();
  if (!given) return json(401, "Missing x-api-key header.");
  if (given.length > 200) return json(401, "Invalid API key.");

  const key = await one<{ id: number; game_id: number; rate_limit: number }>(
    "SELECT id, game_id, rate_limit FROM api_keys WHERE key_hash = $1 AND revoked_at IS NULL",
    [hashKey(given)]
  );
  if (key) {
    const limited = rateLimited(`key:${key.id}`, key.rate_limit);
    if (limited) return limited;
    await touch(key.id);
    return { keyId: key.id, gameId: key.game_id };
  }

  if (legacyKeyMatches(given)) {
    const gameId = await legacyGameId();
    if (gameId === null) return json(503, "No game exists yet for the legacy GAME_API_KEY to report to.");
    const limited = rateLimited("legacy", LEGACY_RATE_LIMIT);
    if (limited) return limited;
    return { keyId: null, gameId };
  }

  return json(401, "Invalid API key.");
}
