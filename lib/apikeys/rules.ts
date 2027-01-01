import { createHash } from "node:crypto";

/*
  Roblox API keys: how a key looks, how it is stored, and the per-key rate
  limit. Pure, so it can be tested without a database.

  A key is "hcs_" plus 40 base62 characters (about 238 bits). Only its
  SHA-256 is stored; the first 8 characters after "hcs_" are kept in the
  clear so staff can tell keys apart in the list.
*/

const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const SECRET_LENGTH = 40;

export function newKeySecret(): string {
  let out = "";
  while (out.length < SECRET_LENGTH) {
    const bytes = crypto.getRandomValues(new Uint8Array(64));
    for (const b of bytes) {
      // 248 = 4 × 62: drop the top few values so every character is equally likely.
      if (b < 248 && out.length < SECRET_LENGTH) out += BASE62[b % 62];
    }
  }
  return `hcs_${out}`;
}

export function hashKey(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function keyPrefix(secret: string): string {
  return secret.slice(4, 12);
}

export type RateWindow = { start: number; count: number };

/**
 * Fixed-window rate limit: `limit` calls per `windowMs`, counted from the
 * first call in the window. Returns the window to store for next time.
 */
export function allow(
  window: RateWindow | undefined,
  now: number,
  limit: number,
  windowMs = 60_000
): { ok: boolean; window: RateWindow; retryAfterSec: number } {
  if (!window || now - window.start >= windowMs || now < window.start) {
    return { ok: true, window: { start: now, count: 1 }, retryAfterSec: 0 };
  }
  if (window.count < limit) {
    return { ok: true, window: { start: window.start, count: window.count + 1 }, retryAfterSec: 0 };
  }
  const left = window.start + windowMs - now;
  const retryAfterSec = Math.min(Math.ceil(windowMs / 1000), Math.max(1, Math.ceil(left / 1000)));
  return { ok: false, window, retryAfterSec };
}
