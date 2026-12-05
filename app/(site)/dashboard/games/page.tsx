import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { NewItem } from "@/components/editable-row";
import { GameFields } from "@/components/admin-fields";
import { PageTitle } from "@/components/ui";
import { saveGame } from "@/lib/actions/games";
import { staffPage } from "@/lib/dashboard";
import { can } from "@/lib/auth";
import { query } from "@/lib/db";
import { GAME_STATUS } from "@/lib/games/labels";
import type { GameStatus } from "@/lib/games/labels";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Games" };

export default async function GamesAdmin() {
  const me = await staffPage("/dashboard/games", PERMISSIONS.GAMES_MANAGE);
  const games = await query<{ id: number; title: string; slug: string; banner_color: string; status: GameStatus; news: number }>(
    "SELECT g.id, g.title, g.slug, g.banner_color, g.status, (SELECT COUNT(*)::int FROM game_releases n WHERE n.game_id = g.id) AS news FROM games g ORDER BY g.position, g.id"
  );
  return (
    <div className="space-y-8">
      <PageTitle title="Games" lead="The library on the Games page, and each game's patch notes." />
      <NewItem label="Add a game">
        <ActionForm action={saveGame} className="space-y-4">
          <GameFields canLabel={can(me, PERMISSIONS.RELEASES_PUBLISH)} />
          <SubmitButton>Add game</SubmitButton>
        </ActionForm>
      </NewItem>
      <ul className="space-y-3">
        {games.map((g) => (
          <li key={g.id}>
            <Link href={`/dashboard/games/${g.id}`} className="flex items-center gap-4 rounded-lg border border-line bg-raised px-4 py-3 hover:border-sea">
              <span className="h-9 w-1.5 rounded-full" style={{ background: g.banner_color }} />
              <span className="flex-1 font-medium">{g.title}</span>
              <span className="text-sm text-muted">{GAME_STATUS[g.status]} · {g.news} {g.news === 1 ? "entry" : "entries"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
