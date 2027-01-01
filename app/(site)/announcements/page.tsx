import type { Metadata } from "next";
import { PinIcon } from "@/components/icons";
import { Markdown } from "@/components/markdown";
import { ButtonLink, Empty, PageTitle, formatDate } from "@/components/ui";
import { can, requireUserPage } from "@/lib/auth";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const me = await requireUserPage("/announcements");
  const items = await query<{ id: number; title: string; body: string; pinned: boolean; created_at: Date; author: string | null }>(
    `SELECT a.id, a.title, a.body, a.pinned, a.created_at, u.display_name AS author
     FROM announcements a LEFT JOIN users u ON u.id = a.author_user_id
     ORDER BY a.pinned DESC, a.created_at DESC LIMIT 50`
  );
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <PageTitle
        title="Announcements"
        lead="Orders and news from studio staff, for members."
        actions={
          can(me, PERMISSIONS.ANNOUNCEMENTS_MANAGE) && (
            <ButtonLink href="/dashboard/announcements" variant="quiet">
              Post an announcement
            </ButtonLink>
          )
        }
      />
      {items.length === 0 ? (
        <div className="mt-10">
          <Empty title="Nothing posted yet" />
        </div>
      ) : (
        <ol className="mt-10 space-y-10">
          {items.map((a) => (
            <li key={a.id} id={`announcement-${a.id}`} className="scroll-mt-24 border-t-2 border-ink pt-4">
              <p className="flex items-center gap-2 text-sm text-muted">
                {a.pinned && <PinIcon size={15} className="text-signal" aria-label="Pinned" />}
                {formatDate(a.created_at)}
                {a.author && ` · ${a.author}`}
              </p>
              <h2 className="mt-1 text-3xl">{a.title}</h2>
              <Markdown source={a.body} className="mt-3" />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
