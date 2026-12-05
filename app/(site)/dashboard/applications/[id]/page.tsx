import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ReviewButtons } from "@/components/review-buttons";
import { Avatar, Checkbox, Field, Input, PageTitle, Select, StatusPill, buttonClass, cx, formatDate } from "@/components/ui";
import { canEditForm, canManageUnit, canReviewForm } from "@/lib/access";
import { reviewSubmission } from "@/lib/actions/applications";
import { staffPage } from "@/lib/dashboard";
import { one, query } from "@/lib/db";
import { parseFields } from "@/lib/forms";
import { ranksForUnit } from "@/lib/ranks";

export const metadata: Metadata = { title: "Review applications" };

const FILTERS = { pending: "Waiting", accepted: "Accepted", rejected: "Not accepted" } as const;

export default async function ReviewPage({ params, searchParams }: PageProps<"/dashboard/applications/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const me = await staffPage(`/dashboard/applications/${id}`);
  const form = await one<{ id: number; title: string; fields: unknown; org_unit_id: number | null; unit: string | null }>(
    `SELECT f.id, f.title, f.fields, f.org_unit_id, o.name AS unit FROM application_forms f
     LEFT JOIN org_units o ON o.id = f.org_unit_id WHERE f.id = $1`,
    [id]
  );
  if (!form || !(await canReviewForm(me, form))) notFound();
  const sp = await searchParams;
  const status = (typeof sp.status === "string" && sp.status in FILTERS ? sp.status : "pending") as keyof typeof FILTERS;
  const fields = parseFields(form.fields);
  const labelOf = (k: string) => fields.find((f) => f.name === k)?.label || k.replace(/_/g, " ");

  const [subs, counts, editable, canAssign] = await Promise.all([
    query<{ id: number; user_id: number | null; name: string | null; avatar: string | null; answers: Record<string, string>; created_at: Date; reviewer: string | null; reviewed_at: Date | null }>(
      `SELECT s.id, s.user_id, u.display_name AS name, u.avatar_url AS avatar, s.answers, s.created_at,
              r.display_name AS reviewer, s.reviewed_at
       FROM application_submissions s LEFT JOIN users u ON u.id = s.user_id LEFT JOIN users r ON r.id = s.reviewer_id
       WHERE s.form_id = $1 AND s.status = $2 ORDER BY s.created_at ${status === "pending" ? "ASC" : "DESC"} LIMIT 100`,
      [id, status]
    ),
    query<{ status: string; n: number }>("SELECT status, COUNT(*)::int AS n FROM application_submissions WHERE form_id = $1 GROUP BY status", [id]),
    canEditForm(me, form.org_unit_id),
    form.org_unit_id ? canManageUnit(me, form.org_unit_id) : Promise.resolve(false)
  ]);
  const ladder = form.org_unit_id && canAssign ? await ranksForUnit(form.org_unit_id) : [];
  const count = (s: string) => counts.find((c) => c.status === s)?.n ?? 0;

  return (
    <div className="space-y-8">
      <PageTitle
        title={form.title}
        lead={form.unit ? `Applications to ${form.unit}` : "Studio-wide applications"}
        actions={
          editable && (
            <Link href={`/dashboard/applications/${id}/edit`} className={buttonClass("quiet")}>
              Edit questions
            </Link>
          )
        }
      />
      <nav aria-label="Filter by status" className="flex gap-1 border-b border-line">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((s) => (
          <Link
            key={s}
            href={`?status=${s}`}
            aria-current={s === status ? "page" : undefined}
            className={cx("-mb-px border-b-2 px-3 py-2 text-[0.95rem]", s === status ? "border-signal font-medium" : "border-transparent text-muted hover:text-ink")}
          >
            {FILTERS[s]} <span className="tabular-nums text-muted">{count(s)}</span>
          </Link>
        ))}
      </nav>

      {subs.length === 0 ? (
        <p className="text-muted">{status === "pending" ? "Nothing waiting. Good work." : "None yet."}</p>
      ) : (
        <ul className="space-y-5">
          {subs.map((s) => (
            <li key={s.id} id={`s-${s.id}`} className="scroll-mt-24 rounded-lg border border-line bg-raised">
              <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
                <Avatar src={s.avatar} name={s.name || "?"} size={34} />
                <div className="flex-1">
                  {s.user_id ? (
                    <Link href={`/profile/${s.user_id}`} className="font-medium hover:text-sea">
                      {s.name}
                    </Link>
                  ) : (
                    <span className="font-medium text-muted">Former member</span>
                  )}
                  <p className="text-sm text-muted">Sent {formatDate(s.created_at, true)}</p>
                </div>
                {status !== "pending" && (
                  <span className="text-sm text-muted">
                    <StatusPill status={status} /> {s.reviewer && `by ${s.reviewer}`} {s.reviewed_at && formatDate(s.reviewed_at)}
                  </span>
                )}
              </header>
              <dl className="space-y-4 px-5 py-4">
                {Object.entries(s.answers || {}).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm text-muted">{labelOf(k)}</dt>
                    <dd className="mt-0.5 whitespace-pre-wrap">{String(v)}</dd>
                  </div>
                ))}
              </dl>
              {status === "pending" && (
                <ActionForm action={reviewSubmission} className="space-y-3 border-t border-line bg-surface px-5 py-4">
                  <input type="hidden" name="submissionId" value={s.id} />
                  <div className="flex flex-wrap items-end gap-4">
                    <Field label="Note to the applicant" hint="Optional, included in their notification" className="min-w-64 flex-1">
                      <Input name="note" maxLength={500} />
                    </Field>
                    {canAssign && s.user_id && (
                      <div className="space-y-2">
                        <Checkbox name="assign" defaultChecked label={`If accepted, add to ${form.unit}`} />
                        {ladder.length > 0 && (
                          <Select name="rankId" defaultValue="" aria-label="Starting rank" className="h-8 py-1 text-sm">
                            <option value="">No starting rank</option>
                            {ladder.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </Select>
                        )}
                      </div>
                    )}
                  </div>
                  <ReviewButtons />
                </ActionForm>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
