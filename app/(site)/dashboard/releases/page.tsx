import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Empty, PageTitle, formatDate } from "@/components/ui";
import { startEntry } from "@/lib/actions/releases";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { RELEASE_KIND, type ReleaseKind } from "@/lib/games/labels";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Releases" };

type Row = {
  id: number;
  game_id: number;
  game_title: string;
  kind: ReleaseKind;
  version: string | null;
  title: string;
  draft: boolean;
  published_at: Date | null;
};

export default async function ReleasesAdmin() {
  await staffPage("/dashboard/releases", PERMISSIONS.RELEASES_PUBLISH);
  const [games, rows] = await Promise.all([
    query<{ id: number; title: string }>("SELECT id, title FROM games ORDER BY position, id"),
    query<Row>(
      `SELECT r.id, r.game_id, g.title AS game_title, r.kind, r.version, r.title, r.draft, r.published_at
       FROM game_releases r JOIN games g ON g.id = r.game_id
       ORDER BY r.draft DESC, r.published_at DESC NULLS FIRST, r.id DESC`
    )
  ]);
  if (games.length === 0) {
    return (
      <div className="space-y-8">
        <PageTitle title="Releases" />
        <Empty title="No games yet">Add a game first, then its releases and devlogs show up here.</Empty>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <PageTitle title="Releases" lead="Drafts wait here until you publish them. Only published entries show on a game's page." />
      {games.map((g) => {
        const mine = rows.filter((r) => r.game_id === g.id);
        return (
          <section key={g.id} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl">{g.title}</h2>
              <div className="flex gap-2">
                {(["release", "devlog"] as const).map((kind) => (
                  <ActionForm key={kind} action={startEntry} showMessage={false}>
                    <input type="hidden" name="gameId" value={g.id} />
                    <input type="hidden" name="kind" value={kind} />
                    <SubmitButton size="sm" variant="quiet" pendingLabel="Starting…">
                      {kind === "release" ? "New release" : "New devlog"}
                    </SubmitButton>
                  </ActionForm>
                ))}
              </div>
            </div>
            {mine.length === 0 ? (
              <p className="text-muted">Nothing here yet.</p>
            ) : (
              <ul className="space-y-2">
                {mine.map((r) => (
                  <li key={r.id}>
                    <Link href={`/dashboard/releases/${r.id}`} className="flex items-baseline gap-3 rounded-lg border border-line bg-raised px-4 py-3 hover:border-sea">
                      <span className="font-record text-sm text-muted">{r.draft ? "Draft" : formatDate(r.published_at)}</span>
                      <span className="flex-1 font-medium">{r.title}</span>
                      <span className="text-sm text-muted">
                        {RELEASE_KIND[r.kind]}
                        {r.version ? ` ${r.version}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
