"use server";

import { z } from "zod";
import { outranks } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { actor } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { audit, notify } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { describe, parseRule, ruleFromForm } from "@/lib/titles/rules";
import { ruleNames } from "@/lib/titles/queries";
import { checkbox, formObject, hexColor, id, optionalText, text } from "@/lib/validate";

/*
  Titles (design section 13), managed by staff with career.manage. Granted titles are given
  and taken back by hand; earned titles unlock on their own (lib/titles/sync.ts) and can't be
  taken back by hand, only retired. Retired titles can't be granted or earned any more;
  members who hold one keep it. Every change is audited.
*/

const NAME_TAKEN = "There's already a title with that name.";

function nameTaken(e: unknown): boolean {
  const err = e as { code?: string; constraint?: string } | null;
  return err?.code === "23505" && err.constraint === "titles_name_unique";
}

async function titleOrFail(titleId: number) {
  const t = await one<{ id: number; name: string; kind: "granted" | "earned"; retired: boolean }>(
    "SELECT id, name, kind, retired_at IS NOT NULL AS retired FROM titles WHERE id = $1",
    [titleId]
  );
  if (!t) fail("That title no longer exists.");
  return t;
}

export async function createTitle(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const o = formObject(fd);
    const input = z
      .object({
        name: text(40, "Title name"),
        description: optionalText(200).default(null),
        color: hexColor,
        kind: z.enum(["granted", "earned"], { message: "Choose how the title is given." })
      })
      .parse(o);

    let rule = null;
    let summary: string | null = null;
    if (input.kind === "earned") {
      const parsed = parseRule(ruleFromForm(o));
      if (!parsed.ok) fail(parsed.error);
      rule = parsed.rule;
      const names = await ruleNames();
      if (rule.kind === "holds_medal" && !names.medals.has(rule.medalId)) fail("That medal no longer exists.");
      if ((rule.kind === "game_level" || rule.kind === "game_stat") && !names.games.has(rule.gameId)) fail("That game no longer exists.");
      summary = describe(rule, names);
    }

    const clash = await one("SELECT 1 FROM titles WHERE lower(name) = lower($1)", [input.name]);
    if (clash) fail(NAME_TAKEN);
    let row: { id: number } | null;
    try {
      row = await one<{ id: number }>(
        "INSERT INTO titles (name, description, color, kind, rule, created_by) VALUES ($1, $2, $3, $4, $5::jsonb, $6) RETURNING id",
        [input.name, input.description, input.color.toUpperCase(), input.kind, rule ? JSON.stringify(rule) : null, me.id]
      );
    } catch (e) {
      if (nameTaken(e)) fail(NAME_TAKEN);
      throw e;
    }
    await audit(me.id, "title.create", "title", row!.id, { name: input.name, kind: input.kind, rule: summary });
    refreshAll();
    return input.kind === "earned"
      ? `Title created (${summary}). Members who meet it get it when their record is next checked: a profile view, a medal or a game save.`
      : "Title created. Grant it from here or from a member's profile.";
  });
}

/** Name, description and colour. How a title is given, and an earned title's rule, stay as created. */
export async function updateTitle(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const input = z
      .object({ id, name: text(40, "Title name"), description: optionalText(200).default(null), color: hexColor })
      .parse(formObject(fd));
    const t = await titleOrFail(input.id);
    const clash = await one<{ id: number }>("SELECT id FROM titles WHERE lower(name) = lower($1)", [input.name]);
    if (clash && clash.id !== t.id) fail(NAME_TAKEN);
    try {
      await query("UPDATE titles SET name = $1, description = $2, color = $3 WHERE id = $4", [
        input.name,
        input.description,
        input.color.toUpperCase(),
        t.id
      ]);
    } catch (e) {
      if (nameTaken(e)) fail(NAME_TAKEN);
      throw e;
    }
    await audit(me.id, "title.update", "title", t.id, { name: input.name, ...(t.name !== input.name ? { was: t.name } : {}) });
    refreshAll();
    return "Title saved.";
  });
}

/** Retire (no new grants, nobody earns it any more; holders keep it) or bring back into use. */
export async function retireTitle(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const input = z.object({ id, retire: checkbox }).parse(formObject(fd));
    const t = await titleOrFail(input.id);
    if (input.retire === t.retired) return input.retire ? "Already retired." : "Already in use.";
    await query(`UPDATE titles SET retired_at = ${input.retire ? "now()" : "NULL"} WHERE id = $1`, [t.id]);
    await audit(me.id, input.retire ? "title.retire" : "title.restore", "title", t.id, { name: t.name });
    refreshAll();
    return input.retire ? "Title retired. Members who hold it keep it." : "Title back in use.";
  });
}

async function memberOrFail(userId: number) {
  const u = await one<{ display_name: string }>("SELECT display_name FROM users WHERE id = $1", [userId]);
  if (!u) fail("That member no longer exists.");
  return u;
}

export async function grantTitle(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const input = z.object({ titleId: id, userId: z.coerce.number().int().positive("Pick a member from the list.") }).parse(formObject(fd));
    const t = await titleOrFail(input.titleId);
    const user = await memberOrFail(input.userId);
    if (t.kind === "earned") fail(`${t.name} is earned, not granted. Members get it when they meet its rule.`);
    if (t.retired) fail(`${t.name} is retired, so it can't be granted any more.`);
    if (!(await outranks(me, input.userId))) {
      fail(input.userId === me.id ? "You can't grant a title to yourself." : "You can only grant titles to members ranked below you.");
    }
    const added = await query(
      "INSERT INTO member_titles (user_id, title_id, granted_by) VALUES ($1, $2, $3) ON CONFLICT (user_id, title_id) DO NOTHING RETURNING title_id",
      [input.userId, t.id, me.id]
    );
    if (!added.length) return `${user.display_name} already holds ${t.name}.`;
    await audit(me.id, "title.grant", "user", input.userId, { title: t.name });
    await notify(input.userId, "title.granted", `You were granted the title ${t.name}`, "Choose it in your account settings to show it under your name.", "/account#profile");
    refreshAll();
    return `${t.name} granted to ${user.display_name}.`;
  });
}

/** Take back a granted title. Earned titles are kept once earned; they can only be retired. */
export async function revokeTitle(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.CAREER_MANAGE);
    const input = z.object({ titleId: id, userId: id }).parse(formObject(fd));
    const t = await titleOrFail(input.titleId);
    const user = await memberOrFail(input.userId);
    if (t.kind === "earned") fail(`${t.name} was earned, so it can't be taken back. Retire the title instead.`);
    if (!(await outranks(me, input.userId))) {
      fail(input.userId === me.id ? "You can't take back your own title." : "You can only take titles back from members ranked below you.");
    }
    // Dropping the holding also clears it as the member's chosen title (foreign key, ON DELETE SET NULL).
    const gone = await query("DELETE FROM member_titles WHERE user_id = $1 AND title_id = $2 RETURNING title_id", [input.userId, t.id]);
    if (!gone.length) return `${user.display_name} doesn't hold ${t.name}.`;
    await audit(me.id, "title.revoke", "user", input.userId, { title: t.name });
    await notify(input.userId, "title.revoked", `The title ${t.name} was taken back`, null, `/profile/${input.userId}`);
    refreshAll();
    return `${t.name} taken back from ${user.display_name}.`;
  });
}
