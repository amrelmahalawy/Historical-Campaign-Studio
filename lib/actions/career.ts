"use server";

import { z } from "zod";
import { actor } from "@/lib/auth";
import { outranks } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query } from "@/lib/db";
import { audit, notify, postWebhook } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { formObject, id, text } from "@/lib/validate";

async function target(userId: number) {
  const me = await actor(PERMISSIONS.CAREER_MANAGE);
  if (!(await outranks(me, userId))) {
    fail(userId === me.id ? "You can't change your own service record." : "You can only change records of members ranked below you.");
  }
  const user = await one<{ display_name: string }>("SELECT display_name FROM users WHERE id = $1", [userId]);
  if (!user) fail("That member no longer exists.");
  return { me, user };
}

export async function issueWarning(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const input = z.object({ userId: id, reason: text(500, "Reason") }).parse(formObject(fd));
    const { me, user } = await target(input.userId);
    const row = await one<{ id: number }>("INSERT INTO member_warnings (user_id, reason, issued_by) VALUES ($1, $2, $3) RETURNING id", [
      input.userId,
      input.reason,
      me.id
    ]);
    await audit(me.id, "career.warning.issue", "user", input.userId, { warning: row!.id });
    await notify(input.userId, "career.warning", "You received a warning", input.reason, `/profile/${input.userId}`);
    postWebhook(process.env.CAREER_WEBHOOK_URL, {
      title: `Warning issued to ${user.display_name}`,
      description: input.reason,
      color: 0xa83a28,
      fields: [{ name: "Issued by", value: me.displayName }]
    });
    refreshAll();
    return "Warning recorded.";
  });
}

export async function removeWarning(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const warningId = id.parse(fd.get("warningId"));
    const w = await one<{ user_id: number }>("SELECT user_id FROM member_warnings WHERE id = $1", [warningId]);
    if (!w) fail("That warning was already removed.");
    const { me } = await target(w.user_id);
    await query("DELETE FROM member_warnings WHERE id = $1", [warningId]);
    await audit(me.id, "career.warning.remove", "user", w.user_id, { warning: warningId });
    refreshAll();
    return "Warning removed.";
  });
}

// Medals (create, edit, retire, award, revoke) moved to lib/actions/medals.ts, which scopes them
// to general medals and each faction's and nation's own (design section 12).
