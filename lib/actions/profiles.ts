"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, run, type ActionState } from "@/lib/action";
import { actor } from "@/lib/auth";
import { one } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { ROBLOX_USER_ID } from "@/lib/profiles/api";
import { MAX_PROFILE_BYTES, MAX_VERSION, parseProfile } from "@/lib/profiles/rules";
import { saveProfile } from "@/lib/profiles/store";
import { formObject, id } from "@/lib/validate";

/** Staff correct a player's profile as JSON. Versioned like a game save, and audited (in saveProfile). */
export async function saveGameProfile(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.PROFILES_MANAGE);
    const input = z
      .object({
        gameId: id,
        robloxUserId: z.string().regex(ROBLOX_USER_ID, "That isn't a Roblox user id."),
        version: z.coerce.number().int().min(0).max(MAX_VERSION),
        json: z.string().max(MAX_PROFILE_BYTES * 2, `The profile is over ${MAX_PROFILE_BYTES / 1024} KB.`)
      })
      .parse(formObject(fd));

    const game = await one<{ id: number }>("SELECT id FROM games WHERE id = $1", [input.gameId]);
    if (!game) fail("That game no longer exists.");

    let raw: unknown;
    try {
      raw = JSON.parse(input.json);
    } catch {
      fail("That isn't valid JSON. Check for a missing comma or quote.");
    }
    const parsed = parseProfile(raw);
    if (!parsed.ok) fail(parsed.error);

    const result = await saveProfile(input.gameId, input.robloxUserId, input.version, parsed.profile, { userId: me.id });
    revalidatePath(`/dashboard/profiles/${input.gameId}/${input.robloxUserId}`);
    if (!result.ok) {
      fail(`The game saved this profile since you opened it (now version ${result.current.version}). Reload the page and make your change again.`);
    }
    return `Saved as version ${result.version}.`;
  });
}
