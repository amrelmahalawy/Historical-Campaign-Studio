import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageUseList } from "@/components/image-use";
import { PostText } from "@/components/post-text";
import { Empty, Field, PageTitle, Textarea, formatDate } from "@/components/ui";
import { dismissReports, resolveRemove } from "@/lib/actions/social";
import { staffPage } from "@/lib/dashboard";
import { PERMISSIONS } from "@/lib/permissions";
import { imageUseFor, openReports, recentlyHandled } from "@/lib/social/queries";
import { BODY_LIMITS } from "@/lib/social/rules";

export const metadata: Metadata = { title: "Reports" };

/*
  Reports (design section 13), under Management, for staff with posts.moderate. Open reports are
  gathered by the post or comment they're about, the most reported first. Removing the item
  (with a reason its author is told) or dismissing it resolves every open report on it. Both
  are audited.

  Pictures: identical files share one media row, so a reported post's picture may also show on
  other posts or as a banner. Removing the post deletes only the pictures nothing else uses; each
  shared one is listed with where else it shows.
  TODO(Task 6e follow-up): a "remove everywhere" action that takes a shared picture off every
  post and banner at once. Deferred; see the Task 6e report.
*/

export default async function ReportsPage() {
  await staffPage("/dashboard/reports", PERMISSIONS.POSTS_MODERATE);
  const [groups, handled] = await Promise.all([openReports(), recentlyHandled()]);
  const imageUses = await imageUseFor(groups.filter((g) => g.kind === "post" && g.images > 0 && !g.removedAt).map((g) => g.targetId));

  return (
    <div className="space-y-10">
      <PageTitle
        title="Reports"
        lead="Posts and comments members have reported. Remove what breaks the rules, with a reason its author is told; dismiss the rest."
      />

      {groups.length === 0 ? (
        <Empty title="Nothing to review">When a member reports a post or comment, it shows up here.</Empty>
      ) : (
        <ol className="divide-y divide-line border-y border-line">
          {groups.map((g) => {
            const gone = g.authorId === null;
            const where = g.postId ? `/posts/${g.postId}${g.kind === "comment" ? `#comment-${g.targetId}` : ""}` : null;
            return (
              <li key={`${g.kind}:${g.targetId}`} className="grid gap-5 py-6 lg:grid-cols-[1fr_20rem]">
                <div className="min-w-0">
                  <p className="text-sm text-muted">
                    {g.kind === "post" ? "Post" : "Comment"}
                    {g.authorName && (
                      <>
                        {" "}
                        by{" "}
                        <Link href={`/profile/${g.authorId}`} className="font-medium text-ink hover:text-sea">
                          {g.authorName}
                        </Link>
                      </>
                    )}
                    {" · "}
                    {g.reports.length} {g.reports.length === 1 ? "report" : "reports"} since {formatDate(g.first, true)}
                    {where && (
                      <>
                        {" · "}
                        <Link href={where} className="text-sea underline-offset-4 hover:underline">
                          Open
                        </Link>
                      </>
                    )}
                  </p>
                  {gone ? (
                    <p className="mt-2 italic text-muted">Deleted by its author.</p>
                  ) : (
                    <blockquote className="report-quote mt-2">
                      {g.body ? <PostText text={g.body} /> : <p className="italic text-muted">No text.</p>}
                      {g.images > 0 && (
                        <p className="mt-1 text-sm text-muted">
                          With {g.images} {g.images === 1 ? "image" : "images"}.
                        </p>
                      )}
                      {g.kind === "post" && <ImageUseList uses={imageUses.get(g.targetId) ?? []} />}
                      {g.removedAt && <p className="mt-1 text-sm text-alert">Already removed {formatDate(g.removedAt, true)}.</p>}
                    </blockquote>
                  )}
                  <ul className="mt-4 space-y-2">
                    {g.reports.map((r) => (
                      <li key={r.id} className="text-[0.95rem]">
                        <Link href={`/profile/${r.reporterId}`} className="font-medium hover:text-sea">
                          {r.reporter}
                        </Link>{" "}
                        <span className="text-sm text-muted">{formatDate(r.at, true)}</span>
                        <span className="block break-words">{r.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  {!gone && !g.removedAt && (
                    <ActionForm action={resolveRemove} confirm={`Remove this ${g.kind}? Its author is told the reason.`} className="space-y-2">
                      <input type="hidden" name="kind" value={g.kind} />
                      <input type="hidden" name="targetId" value={g.targetId} />
                      {g.kind === "post" && <input type="hidden" name="postId" value={g.targetId} />}
                      <Field label="Reason for removing" hint={g.kind === "post" && g.images > 0 ? "Images not used elsewhere are deleted now." : undefined}>
                        <Textarea name="reason" rows={3} maxLength={BODY_LIMITS.report} required />
                      </Field>
                      <SubmitButton variant="danger" size="sm" pendingLabel="Removing…">
                        Remove {g.kind}
                      </SubmitButton>
                    </ActionForm>
                  )}
                  <ActionForm action={dismissReports}>
                    <input type="hidden" name="kind" value={g.kind} />
                    <input type="hidden" name="targetId" value={g.targetId} />
                    <SubmitButton variant="quiet" size="sm" pendingLabel="Dismissing…">
                      {gone || g.removedAt ? "Close" : "Dismiss"} {g.reports.length === 1 ? "report" : "reports"}
                    </SubmitButton>
                  </ActionForm>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {handled.length > 0 && (
        <section aria-labelledby="handled">
          <h2 id="handled" className="text-2xl">
            Recently handled
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {handled.map((h, i) => (
              <li key={`${h.target_kind}:${h.target_id}:${h.status}:${h.handler ?? ""}:${i}`} className="flex flex-wrap gap-x-3 py-2 text-[0.95rem]">
                <span>
                  {h.target_kind === "post" ? "Post" : "Comment"} {h.target_id}: {h.status === "removed" ? "removed" : "dismissed"}
                  {h.handler ? ` by ${h.handler}` : " (deleted by its author)"}
                </span>
                <span className="text-sm text-muted">
                  {h.reports} {h.reports === 1 ? "report" : "reports"} · {formatDate(h.handled_at, true)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
