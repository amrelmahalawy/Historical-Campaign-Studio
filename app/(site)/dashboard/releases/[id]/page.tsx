import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ReleaseEditor } from "@/components/release-editor";
import { PageTitle, buttonClass } from "@/components/ui";
import { deleteRelease } from "@/lib/actions/releases";
import { staffPage } from "@/lib/dashboard";
import { one, query } from "@/lib/db";
import type { ReleaseKind } from "@/lib/games/labels";
import type { MediaRow } from "@/lib/media/rules";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Release" };

export default async function ReleaseEditorPage({ params }: PageProps<"/dashboard/releases/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  await staffPage(`/dashboard/releases/${id}`, PERMISSIONS.RELEASES_PUBLISH);
  const entry = await one<{
    id: number;
    kind: ReleaseKind;
    version: string | null;
    title: string;
    body: string;
    draft: boolean;
    game_title: string;
    game_slug: string;
  }>(
    `SELECT r.id, r.kind, r.version, r.title, r.body, r.draft, g.title AS game_title, g.slug AS game_slug
     FROM game_releases r JOIN games g ON g.id = r.game_id WHERE r.id = $1`,
    [id]
  );
  if (!entry) notFound();
  const [media, tasks] = await Promise.all([
    query<MediaRow>(
      `SELECT m.id, m.bucket, m.key, m.width, m.height, m.bytes
       FROM release_media rm JOIN media m ON m.id = rm.media_id WHERE rm.release_id = $1 ORDER BY rm.position`,
      [id]
    ),
    query<{ id: number; title: string }>(
      "SELECT t.id, t.title FROM release_tasks rt JOIN tasks t ON t.id = rt.task_id WHERE rt.release_id = $1 ORDER BY t.id",
      [id]
    )
  ]);

  return (
    <div className="space-y-8">
      <PageTitle
        title={entry.draft ? "Draft release" : entry.title}
        lead={`${entry.game_title}. ${entry.draft ? "Not public until you publish it." : "Published."}`}
        actions={
          <>
            <Link href="/dashboard/releases" className={buttonClass("ghost")}>
              All releases
            </Link>
            {!entry.draft && (
              <Link href={`/games/${entry.game_slug}`} className={buttonClass("quiet")}>
                View page
              </Link>
            )}
          </>
        }
      />
      {entry.draft && tasks.length > 0 && (
        <p className="text-sm text-muted">
          Publishing marks {tasks.length} finished {tasks.length === 1 ? "task" : "tasks"} as released.
        </p>
      )}
      <ReleaseEditor entry={entry} media={media} />
      {entry.draft && (
        <ActionForm action={deleteRelease} confirm="Delete this draft? Its finished tasks become available for a new release.">
          <input type="hidden" name="id" value={entry.id} />
          <SubmitButton variant="danger" size="sm">
            Delete draft
          </SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}
