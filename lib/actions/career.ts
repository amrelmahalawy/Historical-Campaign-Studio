"use server";

import { z } from "zod";
import { actor } from "@/lib/auth";
import { outranks } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query } from "@/lib/db";
import { audit, notify, postWebhook } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { formObject, hexColor, id, optionalText, text } from "@/lib/validate";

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

export async function awardMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const input = z.object({ userId: id, medalId: id, note: optionalText(300).default(null) }).parse(formObject(fd));
    const { me, user } = await target(input.userId);
    const medal = await one<{ name: string }>("SELECT name FROM medals WHERE id = $1", [input.medalId]);
    if (!medal) fail("Pick a medal from the list.");
    await query("INSERT INTO member_medals (user_id, medal_id, note, awarded_by) VALUES ($1, $2, $3, $4)", [
      input.userId,
      input.medalId,
      input.note,
      me.id
    ]);
    await audit(me.id, "career.medal.award", "user", input.userId, { medal: medal.name });
    await notify(input.userId, "career.medal", `You were awarded the ${medal.name}`, input.note, `/profile/${input.userId}`);
    postWebhook(process.env.CAREER_WEBHOOK_URL, {
      title: `${user.display_name} was awarded the ${medal.name}`,
      description: input.note || undefined,
      color: 0xd99a1e
    });
    refreshAll();
    return "Medal awarded.";
  });
}

export async function revokeMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const awardId = id.parse(fd.get("awardId"));
    const a = await one<{ user_id: number }>("SELECT user_id FROM member_medals WHERE id = $1", [awardId]);
    if (!a) fail("That medal was already removed.");
    const { me } = await target(a.user_id);
    await query("DELETE FROM member_medals WHERE id = $1", [awardId]);
    await audit(me.id, "career.medal.revoke", "user", a.user_id, { award: awardId });
    refreshAll();
    return "Medal removed.";
  });
}

export async function saveMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const input = z
      .object({
        id: z.union([z.literal(""), id]).default(""),
        name: text(60, "Medal name"),
        description: optionalText(300).default(null),
        icon: optionalText(4).default(null),
        color: hexColor
      })
      .parse(formObject(fd));
    if (input.id) {
      await query("UPDATE medals SET name = $1, description = $2, icon = $3, color = $4 WHERE id = $5", [
        input.name,
        input.description,
        input.icon,
        input.color,
        input.id
      ]);
      await audit(me.id, "career.medal.update", "medal", input.id, { name: input.name });
    } else {
      const row = await one<{ id: number }>("INSERT INTO medals (name, description, icon, color) VALUES ($1, $2, $3, $4) RETURNING id", [
        input.name,
        input.description,
        input.icon,
        input.color
      ]);
      await audit(me.id, "career.medal.create", "medal", row!.id, { name: input.name });
    }
    refreshAll();
    return input.id ? "Medal saved." : "Medal created.";
  });
}

export async function deleteMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const medalId = id.parse(fd.get("id"));
    await query("DELETE FROM medals WHERE id = $1", [medalId]);
    await audit(me.id, "career.medal.delete", "medal", medalId);
    refreshAll();
    return "Medal deleted.";
  });
}
