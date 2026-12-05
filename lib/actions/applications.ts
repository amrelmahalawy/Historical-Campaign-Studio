"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { actor } from "@/lib/auth";
import { canEditForm, canManageUnit, canReviewForm } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query, transaction } from "@/lib/db";
import { audit, notify, postWebhook, rateLimit } from "@/lib/events";
import { FormFields, parseFields, validateAnswers } from "@/lib/forms";
import { baseUrl } from "@/lib/oauth";
import { rankForUnit } from "@/lib/ranks";
import { refreshAll } from "@/lib/refresh";
import { formObject, id, optionalId, optionalText, text } from "@/lib/validate";

type FormRow = { id: number; title: string; fields: unknown; status: string; org_unit_id: number | null };

export async function submitApplication(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const formId = id.parse(fd.get("formId"));
    if (!rateLimit(`apply:${me.id}`, 5, 10 * 60_000)) fail("Too many submissions. Try again in a few minutes.");
    const form = await one<FormRow>("SELECT id, title, fields, status, org_unit_id FROM application_forms WHERE id = $1", [formId]);
    if (!form) fail("This form no longer exists.");
    if (form.status !== "open") fail("This form isn't taking applications right now.");
    const fields = parseFields(form.fields);
    const answers = validateAnswers(fields, fd);

    let submissionId: number;
    try {
      const row = await one<{ id: number }>(
        "INSERT INTO application_submissions (form_id, user_id, answers) VALUES ($1, $2, $3) RETURNING id",
        [formId, me.id, JSON.stringify(answers)]
      );
      submissionId = row!.id;
    } catch (err) {
      if ((err as { code?: string }).code === "23505") fail("You already have an application waiting for review on this form.");
      throw err;
    }

    await audit(me.id, "application.submit", "application_submission", submissionId, { form: formId });
    postWebhook(form.org_unit_id ? process.env.DIVISION_WEBHOOK_URL || process.env.APPLICATIONS_WEBHOOK_URL : process.env.APPLICATIONS_WEBHOOK_URL, {
      title: `New application: ${form.title}`,
      description: `From **${me.displayName}**`,
      url: `${baseUrl()}/dashboard/applications/${formId}`,
      color: 0xd99a1e,
      fields: fields.map((f) => ({ name: f.label, value: answers[f.name] || "—" }))
    });
    refreshAll();
    redirect(`/apply/${formId}?sent=1`);
  });
}

export async function withdrawApplication(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const subId = id.parse(fd.get("submissionId"));
    const res = await query("DELETE FROM application_submissions WHERE id = $1 AND user_id = $2 AND status = 'pending' RETURNING id", [
      subId,
      me.id
    ]);
    if (!res.length) fail("Only applications still waiting for review can be withdrawn.");
    await audit(me.id, "application.withdraw", "application_submission", subId);
    refreshAll();
    return "Application withdrawn.";
  });
}

export async function reviewSubmission(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z
      .object({
        submissionId: id,
        decision: z.enum(["accepted", "rejected"]),
        assign: z.string().optional(),
        rankId: optionalId.default(null),
        note: optionalText(500).default(null)
      })
      .parse(formObject(fd));

    const sub = await one<{ id: number; user_id: number | null; status: string; form_id: number; title: string; org_unit_id: number | null }>(
      `SELECT s.id, s.user_id, s.status, s.form_id, f.title, f.org_unit_id
       FROM application_submissions s JOIN application_forms f ON f.id = s.form_id WHERE s.id = $1`,
      [input.submissionId]
    );
    if (!sub) fail("That application no longer exists.");
    if (!(await canReviewForm(me, sub))) fail("You can't review applications for this form.");
    if (sub.status !== "pending") fail("This application has already been reviewed.");
    if (sub.user_id === me.id && !me.isOwner) fail("You can't review your own application.");

    const assign = input.decision === "accepted" && input.assign === "on" && sub.org_unit_id && sub.user_id;
    if (assign && !(await canManageUnit(me, sub.org_unit_id!))) fail("You can't add members to this unit.");

    const rank = assign && input.rankId ? await rankForUnit(sub.org_unit_id!, input.rankId) : null;

    await transaction(async (tx) => {
      await tx.query("UPDATE application_submissions SET status = $1, reviewer_id = $2, reviewed_at = now() WHERE id = $3", [
        input.decision,
        me.id,
        sub.id
      ]);
      if (assign) {
        const unit = (await tx.query("SELECT name FROM org_units WHERE id = $1", [sub.org_unit_id])).rows[0];
        await tx.query(
          `INSERT INTO member_org_units (user_id, org_unit_id, rank_id) VALUES ($1, $2, $3)
           ON CONFLICT (user_id, org_unit_id) DO UPDATE SET rank_id = COALESCE(EXCLUDED.rank_id, member_org_units.rank_id)`,
          [sub.user_id, sub.org_unit_id, rank?.id ?? null]
        );
        await tx.query(
          `INSERT INTO member_org_history (user_id, org_unit_id, org_unit_name_snapshot, event_type, note, recorded_by)
           VALUES ($1, $2, $3, 'joined', $4, $5)`,
          [sub.user_id, sub.org_unit_id, unit?.name, `Accepted via “${sub.title}”`, me.id]
        );
      }
    });

    await audit(me.id, `application.${input.decision}`, "application_submission", sub.id, { form: sub.form_id, assigned: !!assign });
    if (sub.user_id) {
      await notify(
        sub.user_id,
        "application.reviewed",
        input.decision === "accepted" ? `Your application to “${sub.title}” was accepted` : `Your application to “${sub.title}” wasn't accepted`,
        input.note,
        `/apply/${sub.form_id}`
      );
    }
    refreshAll();
    return input.decision === "accepted" ? (assign ? "Accepted and added to the unit." : "Accepted.") : "Marked as not accepted.";
  });
}

export async function saveForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z
      .object({
        id: z.union([z.literal(""), id]).default(""),
        title: text(120, "Title"),
        description: optionalText(4000).default(null),
        status: z.enum(["open", "closed"]),
        orgUnitId: optionalId.default(null),
        fields: z.string().transform((s, ctx) => {
          try {
            return JSON.parse(s);
          } catch {
            ctx.addIssue({ code: "custom", message: "The questions couldn't be read. Reload and try again." });
            return z.NEVER;
          }
        })
      })
      .parse(formObject(fd));
    const fields = FormFields.parse(input.fields);

    if (!(await canEditForm(me, input.orgUnitId))) fail("You can't build forms for that unit.");

    if (input.id) {
      const existing = await one<{ org_unit_id: number | null }>("SELECT org_unit_id FROM application_forms WHERE id = $1", [input.id]);
      if (!existing) fail("That form no longer exists.");
      // Moving a form needs rights over both the old and the new unit.
      if (!(await canEditForm(me, existing.org_unit_id))) fail("You can't edit this form.");
      await query(
        "UPDATE application_forms SET title = $1, description = $2, fields = $3, status = $4, org_unit_id = $5 WHERE id = $6",
        [input.title, input.description, JSON.stringify(fields), input.status, input.orgUnitId, input.id]
      );
      await audit(me.id, "application.form.update", "application_form", input.id, { title: input.title, questions: fields.length });
      refreshAll();
      return "Form saved.";
    }
    const row = await one<{ id: number }>(
      `INSERT INTO application_forms (title, description, fields, status, org_unit_id, created_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [input.title, input.description, JSON.stringify(fields), input.status, input.orgUnitId, me.id]
    );
    await audit(me.id, "application.form.create", "application_form", row!.id, { title: input.title });
    refreshAll();
    redirect(`/dashboard/applications/${row!.id}/edit?created=1`);
  });
}

export async function deleteForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const formId = id.parse(fd.get("id"));
    const form = await one<{ org_unit_id: number | null; title: string }>("SELECT org_unit_id, title FROM application_forms WHERE id = $1", [formId]);
    if (!form) fail("That form no longer exists.");
    if (!(await canEditForm(me, form.org_unit_id))) fail("You can't delete this form.");
    await query("DELETE FROM application_forms WHERE id = $1", [formId]);
    await audit(me.id, "application.form.delete", "application_form", formId, { title: form.title });
    refreshAll();
    redirect("/dashboard/applications");
  });
}
