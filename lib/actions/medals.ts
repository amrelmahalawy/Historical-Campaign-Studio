"use server";

import { z } from "zod";
import { outranks } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { actor, type CurrentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { audit, notify, postWebhook } from "@/lib/events";
import { getMedal, type Medal } from "@/lib/medals/queries";
import { awardRoute, canManageMedal, canRevoke, imageAllowed, medalActor, type MedalRoute } from "@/lib/medals/rules";
import { refreshAll } from "@/lib/refresh";
import { loadOrgSnapshot } from "@/lib/tasks/org";
import { syncTitlesSafely } from "@/lib/titles/sync";
import { checkbox, formObject, hexColor, id, optionalId, optionalText, text } from "@/lib/validate";

/*
  Medals by faction and nation (design section 12). Every action re-checks the rules in
  lib/medals/rules.ts against a fresh org snapshot; the pages only hide what these refuse.
*/

async function context() {
  const me = await actor();
  return { me, who: medalActor(me), snap: await loadOrgSnapshot() };
}

async function medalOrFail(medalId: number): Promise<Medal> {
  const m = await getMedal(medalId);
  if (!m) fail("That medal no longer exists.");
  return m;
}

/** The career.manage route also needs the actor to outrank the member by role, as before. */
async function checkRank(me: CurrentUser, route: MedalRoute, userId: number) {
  if (route === "career" && !(await outranks(me, userId))) fail("You can only award or revoke medals for members ranked below you.");
}

/**
 * A picture for the medal: only one the actor uploaded to the public bucket, one already used as
 * medal art, or the one the medal already shows. Any other media id (say, a draft release's screenshot) is refused.
 */
async function medalImage(me: CurrentUser, mediaId: number | null, currentId: number | null, what: string) {
  if (mediaId === null) return null;
  const row = await one<{ id: number; bucket: string; owner_user_id: number | null; medal_art: boolean }>(
    `SELECT id, bucket, owner_user_id,
            EXISTS (SELECT 1 FROM medals WHERE ribbon_media_id = media.id OR image_media_id = media.id) AS medal_art
       FROM media WHERE id = $1`,
    [mediaId]
  );
  if (!row) fail(`That ${what} is no longer available. Add it again.`);
  if (!imageAllowed({ id: row.id, bucket: row.bucket, ownerUserId: row.owner_user_id, medalArt: row.medal_art }, me.id, currentId)) {
    fail(`That ${what} can't be used here. Upload the picture again from this form.`);
  }
  return row.id;
}

const NAME_TAKEN = "This owner already has a medal with that name.";

/** Postgres unique violation on the owner-and-name index (010b): the same message as the app check. */
function nameTaken(e: unknown): boolean {
  const err = e as { code?: string; constraint?: string } | null;
  return err?.code === "23505" && err.constraint === "medals_owner_name_unique";
}

const MedalInput = z.object({
  id: optionalId.default(null),
  unitId: optionalId.default(null),
  name: text(60, "Medal name"),
  description: optionalText(300).default(null),
  color: hexColor,
  precedence: z.coerce
    .number({ message: "Order of wear must be a number." })
    .int("Order of wear must be a whole number.")
    .min(1, "Order of wear starts at 1.")
    .max(9999, "Order of wear goes up to 9999.")
    .default(100),
  citationRequired: checkbox,
  ribbon: optionalId.default(null),
  image: optionalId.default(null)
});

export async function saveMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const { me, who, snap } = await context();
    const input = MedalInput.parse(formObject(fd));
    if (input.unitId !== null && !snap.units.some((u) => u.id === input.unitId)) fail("That unit no longer exists.");
    if (!canManageMedal(snap, who, { unitId: input.unitId })) {
      fail(input.unitId === null ? "Only staff who manage medals site-wide can create general medals." : "You can't manage that unit's medals.");
    }
    const existing = input.id ? await medalOrFail(input.id) : null;
    if (existing && !canManageMedal(snap, who, existing)) fail("You can't edit this medal.");

    const clash = await one<{ id: number }>(
      "SELECT id FROM medals WHERE unit_id IS NOT DISTINCT FROM $1 AND lower(name) = lower($2)",
      [input.unitId, input.name]
    );
    if (clash && clash.id !== existing?.id) fail(NAME_TAKEN);

    const ribbon = await medalImage(me, input.ribbon, existing?.ribbon?.id ?? null, "ribbon image");
    const image = await medalImage(me, input.image, existing?.image?.id ?? null, "medal image");
    const values = [input.name, input.description, input.color, input.unitId, input.precedence, input.citationRequired, ribbon, image];
    // A save racing another with the same name hits the unique index; say so plainly.
    const write = async <T>(fn: () => Promise<T>) => {
      try {
        return await fn();
      } catch (e) {
        if (nameTaken(e)) fail(NAME_TAKEN);
        throw e;
      }
    };

    if (existing) {
      await write(() =>
        query(
          `UPDATE medals SET name = $1, description = $2, color = $3, unit_id = $4, precedence = $5, citation_required = $6,
             ribbon_media_id = $7, image_media_id = $8 WHERE id = $9`,
          [...values, existing.id]
        )
      );
      await audit(me.id, "career.medal.update", "medal", existing.id, {
        name: input.name,
        ...(existing.unitId !== input.unitId ? { movedFrom: existing.unitId ?? "general", movedTo: input.unitId ?? "general" } : {})
      });
      refreshAll();
      return "Medal saved.";
    }
    const row = await write(() =>
      one<{ id: number }>(
        `INSERT INTO medals (name, description, color, unit_id, precedence, citation_required, ribbon_media_id, image_media_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        values
      )
    );
    await audit(me.id, "career.medal.create", "medal", row!.id, { name: input.name, unit: input.unitId ?? "general" });
    refreshAll();
    return "Medal created.";
  });
}

/** Retire (no new awards; existing ones stay on records) or bring back into use. */
export async function retireMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const { me, who, snap } = await context();
    const input = z.object({ id, retire: checkbox }).parse(formObject(fd));
    const medal = await medalOrFail(input.id);
    if (!canManageMedal(snap, who, medal)) fail("You can't change this medal.");
    if (input.retire === (medal.retiredAt !== null)) return input.retire ? "Already retired." : "Already in use.";
    await query(`UPDATE medals SET retired_at = ${input.retire ? "now()" : "NULL"} WHERE id = $1`, [medal.id]);
    await audit(me.id, input.retire ? "career.medal.retire" : "career.medal.restore", "medal", medal.id, { name: medal.name });
    refreshAll();
    return input.retire ? "Medal retired. Existing awards stay on members' records." : "Medal back in use.";
  });
}

/** Only a medal that was never awarded can be deleted; awarded ones can only be retired. */
export async function deleteMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const { me, who, snap } = await context();
    const medal = await medalOrFail(id.parse(fd.get("id")));
    if (!canManageMedal(snap, who, medal)) fail("You can't delete this medal.");
    if (medal.everAwarded > 0) {
      fail(`The ${medal.name} has been awarded, so it can't be deleted. Retire it instead: no new awards, and existing ones stay on members' records.`);
    }
    const gone = await query("DELETE FROM medals WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM member_medals WHERE medal_id = $1) RETURNING id", [
      medal.id
    ]);
    if (!gone.length) fail(`The ${medal.name} was just awarded, so it can't be deleted. Retire it instead.`);
    await audit(me.id, "career.medal.delete", "medal", medal.id, { name: medal.name, unit: medal.unitId ?? "general" });
    refreshAll();
    return "Medal deleted.";
  });
}

export async function awardMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const { me, who, snap } = await context();
    const input = z
      .object({
        userId: z.coerce.number().int().positive("Pick a member from the list."),
        medalId: id,
        citation: optionalText(300).default(null)
      })
      .parse(formObject(fd));
    const medal = await medalOrFail(input.medalId);
    const user = await one<{ display_name: string }>("SELECT display_name FROM users WHERE id = $1", [input.userId]);
    if (!user) fail("That member no longer exists.");
    if (medal.retiredAt) fail(`The ${medal.name} is retired, so it can't be awarded any more.`);
    const route = awardRoute(snap, who, medal, input.userId);
    if (!route) {
      if (input.userId === me.id) fail("You can't award a medal to yourself.");
      fail(
        medal.unitId === null
          ? "Only staff who manage medals site-wide can award general medals."
          : `You can't award the ${medal.name} to ${user.display_name}. It goes to members of its unit, from someone who commands that unit or one above it.`
      );
    }
    await checkRank(me, route, input.userId);
    if (medal.citationRequired && !input.citation) fail(`The ${medal.name} needs a citation.`);

    await query("INSERT INTO member_medals (user_id, medal_id, citation, awarded_by) VALUES ($1, $2, $3, $4)", [
      input.userId,
      medal.id,
      input.citation,
      me.id
    ]);
    await audit(me.id, "career.medal.award", "user", input.userId, { medal: medal.name, citation: input.citation });
    // Medal-count and holds-medal titles. Never fails the award.
    await syncTitlesSafely(input.userId);
    await notify(input.userId, "career.medal", `You were awarded the ${medal.name}`, input.citation, `/profile/${input.userId}`);
    postWebhook(process.env.CAREER_WEBHOOK_URL, {
      title: `${user.display_name} was awarded the ${medal.name}`,
      description: input.citation || undefined,
      color: 0xd99a1e,
      fields: [{ name: "Awarded by", value: me.displayName }]
    });
    refreshAll();
    return `${medal.name} awarded to ${user.display_name}.`;
  });
}

/** Revoking marks the award (with who and why) instead of deleting it; revoked awards are hidden. */
export async function revokeMedal(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const { me, who, snap } = await context();
    const input = z.object({ awardId: id, reason: text(300, "The reason") }).parse(formObject(fd));
    const award = await one<{ user_id: number; medal_id: number; revoked: boolean }>(
      "SELECT user_id, medal_id, revoked_at IS NOT NULL AS revoked FROM member_medals WHERE id = $1",
      [input.awardId]
    );
    if (!award || award.revoked) fail("That medal was already revoked.");
    const medal = await medalOrFail(award.medal_id);
    const route = canRevoke(snap, who, medal, award.user_id);
    if (!route) fail(award.user_id === me.id ? "You can't revoke your own medal." : "You can't revoke this medal.");
    await checkRank(me, route, award.user_id);

    const done = await query(
      "UPDATE member_medals SET revoked_at = now(), revoked_by = $1, revoke_reason = $2 WHERE id = $3 AND revoked_at IS NULL RETURNING id",
      [me.id, input.reason, input.awardId]
    );
    if (!done.length) fail("That medal was already revoked.");
    await audit(me.id, "career.medal.revoke", "user", award.user_id, { medal: medal.name, award: input.awardId, reason: input.reason });
    await notify(award.user_id, "career.medal", `Your ${medal.name} was revoked`, input.reason, `/profile/${award.user_id}`);
    refreshAll();
    return "Medal revoked.";
  });
}
