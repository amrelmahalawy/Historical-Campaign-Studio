"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { outranks } from "@/lib/access";
import { actor, can, getCurrentUser, secureCookies } from "@/lib/auth";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query } from "@/lib/db";
import { isBloodGroup } from "@/lib/dogtags";
import { audit } from "@/lib/events";
import { deleteUnusedFromDb, publicPicture } from "@/lib/media/art";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { formObject, id, optionalId, text } from "@/lib/validate";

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

const ProfileInput = z.object({
  bio: z
    .string()
    .default("")
    .transform((v) => v.replace(/\r\n?/g, "\n").trim())
    .refine((v) => v.length <= 500, "Your bio can be up to 500 characters.")
    .transform((v) => (v === "" ? null : v)),
  banner: optionalId.default(null),
  bloodGroup: z
    .string()
    .default("")
    .refine((v) => v === "" || isBloodGroup(v), "Pick a blood group from the list.")
    .transform((v) => (v === "" ? null : v)),
  titleId: optionalId.default(null)
});

/** Bio, banner, blood group (for the dog tags) and the title shown under the member's name. */
export async function updateProfile(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = ProfileInput.parse(formObject(fd));
    const cur = await one<{ banner_media_id: number | null }>("SELECT banner_media_id FROM users WHERE id = $1", [me.id]);
    if (!cur) fail("Your account no longer exists.");
    const banner = await publicPicture(me.id, input.banner, cur.banner_media_id, "banner", { ownOnly: true });
    if (input.titleId !== null) {
      const held = await one("SELECT 1 FROM member_titles WHERE user_id = $1 AND title_id = $2", [me.id, input.titleId]);
      if (!held) fail("You can only show a title you hold.");
    }
    await query("UPDATE users SET bio = $1, banner_media_id = $2, blood_group = $3, title_id = $4 WHERE id = $5", [
      input.bio,
      banner,
      input.bloodGroup,
      input.titleId,
      me.id
    ]);
    await audit(me.id, "account.profile", "user", me.id, {
      bio: input.bio ? `${input.bio.length} characters` : "none",
      banner: banner ? "set" : "none",
      bloodGroup: input.bloodGroup ?? "none",
      title: input.titleId ?? "none"
    });
    refreshAll();
    return "Profile saved.";
  });
}

/**
 * Staff take down a member's profile banner (users.manage or career.manage, ranked above the
 * member). The picture is deleted too unless something else still uses it, so it stops being
 * served (whoever first uploaded those bytes).
 */
export async function clearBanner(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    if (!can(me, PERMISSIONS.USERS_MANAGE) && !can(me, PERMISSIONS.CAREER_MANAGE)) fail("You don't have permission to do that.");
    const userId = id.parse(fd.get("userId"));
    if (!(await outranks(me, userId))) {
      fail(userId === me.id ? "Change your own banner in your account settings." : "You can only do this for members ranked below you.");
    }
    const cur = await one<{ banner_media_id: number | null }>("SELECT banner_media_id FROM users WHERE id = $1", [userId]);
    if (!cur) fail("That member no longer exists.");
    if (cur.banner_media_id === null) fail("This member has no banner.");
    await query("UPDATE users SET banner_media_id = NULL WHERE id = $1", [userId]);
    // The id comes from the users row, so not owner-scoped: a shared picture (identical bytes,
    // first uploaded by someone else) goes too, unless it is still used elsewhere.
    const deleted = (await deleteUnusedFromDb([cur.banner_media_id], "moderation").catch(() => 0)) > 0;
    await audit(me.id, "member.banner.clear", "user", userId, { media: cur.banner_media_id, deleted });
    refreshAll();
    return "Banner cleared.";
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
