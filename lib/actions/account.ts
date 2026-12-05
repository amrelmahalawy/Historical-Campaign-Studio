"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { actor, getCurrentUser, secureCookies } from "@/lib/auth";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query } from "@/lib/db";
import { audit } from "@/lib/events";
import { refreshAll } from "@/lib/refresh";
import { id, text } from "@/lib/validate";

/** Works signed out too (stored in a cookie); signed-in members keep it on their profile. */
export async function setTheme(fd: FormData) {
  const theme = fd.get("theme") === "dark" ? "dark" : "light";
  const jar = await cookies();
  jar.set("hcs_theme", theme, { path: "/", sameSite: "lax", secure: secureCookies(), maxAge: 365 * 24 * 3600 });
  const me = await getCurrentUser();
  if (me) await query("UPDATE users SET theme = $1 WHERE id = $2", [theme, me.id]);
  refreshAll();
}

export async function updateDisplayName(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const name = text(40, "Display name").parse(fd.get("displayName"));
    await query("UPDATE users SET display_name = $1 WHERE id = $2", [name, me.id]);
    await audit(me.id, "account.rename", "user", me.id, { name });
    refreshAll();
    return "Display name updated.";
  });
}

export async function unlinkAccount(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const linkId = id.parse(fd.get("linkId"));
    const link = await one<{ provider: string }>("SELECT provider FROM linked_accounts WHERE id = $1 AND user_id = $2", [
      linkId,
      me.id
    ]);
    if (!link) fail("That account isn't linked to your profile.");
    if (link.provider === "discord") {
      const n = (await one<{ n: number }>(
        "SELECT COUNT(*)::int AS n FROM linked_accounts WHERE user_id = $1 AND provider = 'discord'",
        [me.id]
      ))!.n;
      if (n <= 1) fail("Discord is how you sign in, so your last Discord account can't be removed.");
    }
    await query("DELETE FROM linked_accounts WHERE id = $1", [linkId]);
    await audit(me.id, "account.unlink", "linked_account", linkId, { provider: link.provider });
    refreshAll();
    return "Account removed.";
  });
}

export async function renameLink(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const { linkId, label } = z
      .object({ linkId: id, label: z.string().trim().max(30) })
      .parse({ linkId: fd.get("linkId"), label: fd.get("label") ?? "" });
    await query("UPDATE linked_accounts SET label = $1 WHERE id = $2 AND user_id = $3", [label || null, linkId, me.id]);
    refreshAll();
    return "Label saved.";
  });
}

export async function markNotificationsRead() {
  const me = await getCurrentUser();
  if (!me) return;
  await query("UPDATE notifications SET read = true WHERE user_id = $1 AND NOT read", [me.id]);
  refreshAll();
}
