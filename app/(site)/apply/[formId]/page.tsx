import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Markdown } from "@/components/markdown";
import { Field, Input, Notice, Select, StatusPill, Textarea, buttonClass, formatDate } from "@/components/ui";
import { submitApplication } from "@/lib/actions/applications";
import { getCurrentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { parseFields } from "@/lib/forms";

type Form = { id: number; title: string; description: string | null; fields: unknown; status: string; unit: string | null; unit_slug: string | null };

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return one<Form>(
    `SELECT f.id, f.title, f.description, f.fields, f.status, o.name AS unit, o.slug AS unit_slug
     FROM application_forms f LEFT JOIN org_units o ON o.id = f.org_unit_id WHERE f.id = $1`,
    [id]
  );
}

export async function generateMetadata({ params }: PageProps<"/apply/[formId]">): Promise<Metadata> {
  return { title: (await load((await params).formId))?.title || "Apply" };
}

export default async function ApplyPage({ params, searchParams }: PageProps<"/apply/[formId]">) {
  const form = await load((await params).formId);
  if (!form) notFound();
  const sp = await searchParams;
  const me = await getCurrentUser();
  const fields = parseFields(form.fields);
  const last = me
    ? await one<{ status: string; created_at: Date }>(
        "SELECT status, created_at FROM application_submissions WHERE form_id = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 1",
        [form.id, me.id]
      )
    : null;
  const pending = last?.status === "pending";

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      {form.unit && (
        <Link href={`/factions/${form.unit_slug}`} className="text-sm text-muted hover:text-ink">
          {form.unit}
        </Link>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-4">
        <h1 className="text-5xl">{form.title}</h1>
        <StatusPill status={form.status} />
      </div>
      {form.description && <Markdown source={form.description} className="mt-4 text-lg" />}

      <div className="mt-10">
        {sp.sent ? (
          <Notice tone="ok">
            Application sent. Reviewers have been told, and you&apos;ll get a notification when it&apos;s decided. You can track it from{" "}
            <Link href="/account" className="underline">
              your account
            </Link>
            .
          </Notice>
        ) : !me ? (
          <div className="rounded-lg border border-line bg-raised p-6">
            <p>Sign in with Discord to apply. Your answers are linked to your service record.</p>
            <a href={`/login?next=/apply/${form.id}`} className={`${buttonClass("signal")} mt-4`}>
              Sign in to apply
            </a>
          </div>
        ) : pending ? (
          <Notice>
            You applied on {formatDate(last!.created_at)} and it&apos;s still waiting for review. You can withdraw it from{" "}
            <Link href="/account" className="underline">
              your account
            </Link>
            .
          </Notice>
        ) : form.status !== "open" ? (
          <Notice>This form is closed right now. Check back later or ask in the forums.</Notice>
        ) : (
          <>
            {last && (
              <p className="mb-6 text-sm text-muted">
                Your last application on {formatDate(last.created_at)} was {last.status === "accepted" ? "accepted" : "not accepted"}. You can
                apply again.
              </p>
            )}
            <ActionForm action={submitApplication} className="space-y-6 rounded-lg border border-line bg-raised p-6 sm:p-8">
              <input type="hidden" name="formId" value={form.id} />
              {fields.map((f) => {
                const name = `answer_${f.name}`;
                const label = f.required ? f.label : `${f.label} (optional)`;
                return (
                  <Field key={f.name} label={label} hint={f.help}>
                    {f.type === "textarea" ? (
                      <Textarea name={name} rows={5} maxLength={4000} required={f.required} />
                    ) : f.type === "select" ? (
                      <Select name={name} required={f.required} defaultValue="">
                        <option value="">Choose one</option>
                        {f.options.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input name={name} maxLength={300} required={f.required} />
                    )}
                  </Field>
                );
              })}
              {fields.length === 0 && <p className="text-muted">This form has no questions. Submitting sends your name to the reviewers.</p>}
              <SubmitButton variant="signal" size="lg" pendingLabel="Sending…">
                Send application
              </SubmitButton>
            </ActionForm>
          </>
        )}
      </div>
    </div>
  );
}
