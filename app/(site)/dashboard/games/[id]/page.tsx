import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { GameFields } from "@/components/admin-fields";
import { PageTitle, buttonClass, formatDate } from "@/components/ui";
import { deleteGame, saveGame } from "@/lib/actions/games";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { gameById } from "@/lib/games/data";
import { RELEASE_KIND, type ReleaseKind } from "@/lib/games/labels";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Game" };

type Entry = { id: number; kind: ReleaseKind; version: string | null; title: string; draft: boolean; published_at: Date | null };

export default async function GameAdmin({ params }: PageProps<"/dashboard/games/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const me = await staffPage(`/dashboard/games/${id}`, PERMISSIONS.GAMES_MANAGE);
  const game = await gameById(id);
  if (!game) notFound();
  const entries = await query<Entry>(
    "SELECT id, kind, version, title, draft, published_at FROM game_releases WHERE game_id = $1 ORDER BY published_at DESC NULLS FIRST, id DESC",
    [id]
  );

  return (
    <div className="space-y-10">
      <PageTitle
        title={game.title}
        actions={
          <Link href={`/games/${game.slug}`} className={buttonClass("quiet")}>
            View page
          </Link>
        }
      />
      <section className="space-y-4">
        <h2 className="text-2xl">Releases and devlogs</h2>
        {entries.length === 0 ? (
          <p className="text-muted">Nothing posted yet.</p>
        ) : (
          <ul className="space-y-2">
            {entries.map((n) => (
              <li key={n.id} className="flex items-baseline gap-3 rounded-lg border border-line bg-raised px-4 py-3">
                <span className="font-record text-sm text-muted">{n.published_at ? formatDate(n.published_at) : "Draft"}</span>
                <span className="flex-1 font-medium">{n.title}</span>
                <span className="text-sm text-muted">
                  {RELEASE_KIND[n.kind]}
                  {n.version ? ` ${n.version}` : ""}
                  {n.draft && n.published_at ? " (draft)" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-2xl">Game details</h2>
        <ActionForm action={saveGame} className="space-y-4">
          <GameFields g={game} canLabel={can(me, PERMISSIONS.RELEASES_PUBLISH)} />
          <SubmitButton>Save game</SubmitButton>
        </ActionForm>
        <ActionForm action={deleteGame} confirm={`Delete ${game.title} and all ${entries.length} entries? This can't be undone.`}>
          <input type="hidden" name="id" value={game.id} />
          <SubmitButton variant="danger" size="sm">
            Delete game
          </SubmitButton>
        </ActionForm>
      </section>
    </div>
  );
}
