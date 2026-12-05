"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, run, type ActionState } from "@/lib/action";
import { hashKey, keyPrefix, newKeySecret } from "@/lib/apikeys/rules";
import { actor } from "@/lib/auth";
import { one } from "@/lib/db";
import { audit } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { formObject, id, text } from "@/lib/validate";

const rateLimit = z.coerce
  .number({ message: "Enter a request limit." })
  .int("The request limit must be a whole number.")
  .min(10, "The request limit is at least 10 a minute.")
  .max(100_000, "The request limit is at most 100,000 a minute.");

/** The secret comes back once, to show in the copy box. It is never logged or audited. */
export type KeyState = (NonNullable<ActionState> & { secret?: string }) | null;

export async function createApiKey(_prev: KeyState, fd: FormData): Promise<KeyState> {
  let secret = "";
  const state = await run(async () => {
    const me = await actor(PERMISSIONS.APIKEYS_MANAGE);
    const input = z.object({ gameId: id, name: text(60, "Name"), rateLimit: rateLimit.default(1000) }).parse(formObject(fd));
    const game = await one<{ id: number; title: string }>("SELECT id, title FROM games WHERE id = $1", [input.gameId]);
    if (!game) fail("That game no longer exists.");

    secret = newKeySecret();
    const prefix = keyPrefix(secret);
    const row = await one<{ id: number }>(
      "INSERT INTO api_keys (game_id, name, prefix, key_hash, created_by, rate_limit) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [game.id, input.name, prefix, hashKey(secret), me.id, input.rateLimit]
    );
    await audit(me.id, "apikey.create", "api_key", row!.id, { name: input.name, prefix, game: game.title, rate_limit: input.rateLimit });
    revalidatePath("/dashboard/api-keys");
    return `Key created for ${game.title}.`;
  });
  return state?.ok ? { ...state, secret } : state;
}

export async function revokeApiKey(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.APIKEYS_MANAGE);
    const keyId = id.parse(fd.get("id"));
    const row = await one<{ name: string; prefix: string; game: string }>(
      `UPDATE api_keys k SET revoked_at = now() FROM games g
       WHERE k.id = $1 AND k.revoked_at IS NULL AND g.id = k.game_id
       RETURNING k.name, k.prefix, g.title AS game`,
      [keyId]
    );
    if (!row) fail("That key is already revoked or no longer exists.");
    await audit(me.id, "apikey.revoke", "api_key", keyId, { name: row.name, prefix: row.prefix, game: row.game });
    revalidatePath("/dashboard/api-keys");
    return "Key revoked. Game servers using it are refused from now on.";
  });
}

export async function updateApiKeyLimit(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.APIKEYS_MANAGE);
    const input = z.object({ id, rateLimit }).parse(formObject(fd));
    const row = await one<{ name: string; prefix: string; old: number }>(
      `UPDATE api_keys k SET rate_limit = $2 FROM api_keys before
       WHERE k.id = $1 AND before.id = k.id AND k.revoked_at IS NULL
       RETURNING k.name, k.prefix, before.rate_limit AS old`,
      [input.id, input.rateLimit]
    );
    if (!row) fail("That key is revoked or no longer exists.");
    if (row.old !== input.rateLimit) {
      await audit(me.id, "apikey.update", "api_key", input.id, {
        name: row.name,
        prefix: row.prefix,
        rate_limit: `${row.old} → ${input.rateLimit}`
      });
    }
    revalidatePath("/dashboard/api-keys");
    return `Limit set to ${input.rateLimit.toLocaleString("en")} a minute.`;
  });
}
