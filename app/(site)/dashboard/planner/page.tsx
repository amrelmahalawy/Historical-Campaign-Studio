import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageTitle } from "@/components/ui";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { GAME_STATUS, type GameStatus } from "@/lib/games/labels";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Planner" };

export default async function PlannerIndex() {
  await staffPage("/dashboard/planner", PERMISSIONS.PLANNER_USE);
  const games = await query<{ id: number; title: string; slug: string; banner_color: string; status: GameStatus; open: number; review: number }>(
    `SELECT g.id, g.title, g.slug, g.banner_color, g.status,
       (SELECT COUNT(*)::int FROM tasks t WHERE t.game_id = g.id AND t.system = 'planner' AND t.status <> 'done') AS open,
       (SELECT COUNT(*)::int FROM tasks t WHERE t.game_id = g.id AND t.system = 'planner' AND t.status = 'in_review') AS review
     FROM games g ORDER BY g.position, g.id`
  );
  return (
    <div className="space-y-8">
      <PageTitle title="Planner" lead="One board per game. Pick a game to see its tasks." />
      {games.length === 0 ? (
        <Empty title="No games yet">Add a game first, then its board appears here.</Empty>
      ) : (
        <ul className="space-y-3">
          {games.map((g) => (
            <li key={g.id}>
              <Link href={`/dashboard/planner/${g.slug}`} className="flex items-center gap-4 rounded-lg border border-line bg-raised px-4 py-3 hover:border-sea">
                <span className="h-9 w-1.5 rounded-full" style={{ background: g.banner_color }} />
                <span className="flex-1 font-medium">{g.title}</span>
                <span className="text-sm text-muted">
                  {GAME_STATUS[g.status]} · {g.open} open{g.review > 0 ? ` · ${g.review} in review` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
