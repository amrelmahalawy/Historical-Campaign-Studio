import "server-only";
import { query } from "@/lib/db";

export type Title = {
  id: number;
  name: string;
  description: string | null;
  color: string;
  kind: "granted" | "earned";
  rule: unknown;
  retiredAt: Date | null;
  createdAt: Date;
  holders: number;
};

type TitleRow = {
  id: number;
  name: string;
  description: string | null;
  color: string;
  kind: "granted" | "earned";
  rule: unknown;
  retired_at: Date | null;
  created_at: Date;
  holders: number;
};

const toTitle = (r: TitleRow): Title => ({
  id: r.id,
  name: r.name,
  description: r.description,
  color: r.color,
  kind: r.kind,
  rule: r.rule,
  retiredAt: r.retired_at,
  createdAt: r.created_at,
  holders: r.holders
});

/** Every title, in use first, then by name. */
export async function listTitles(): Promise<Title[]> {
  const rows = await query<TitleRow>(
    `SELECT t.id, t.name, t.description, t.color, t.kind, t.rule, t.retired_at, t.created_at,
            (SELECT COUNT(*)::int FROM member_titles mt WHERE mt.title_id = t.id) AS holders
     FROM titles t ORDER BY t.retired_at IS NOT NULL, lower(t.name)`
  );
  return rows.map(toTitle);
}

export type HeldTitle = { id: number; name: string; description: string | null; color: string; kind: "granted" | "earned"; grantedAt: Date; grantedBy: string | null };

/** The titles a member holds, oldest first. Retired titles they hold stay theirs. */
export async function titlesHeldBy(userId: number): Promise<HeldTitle[]> {
  const rows = await query<{
    id: number;
    name: string;
    description: string | null;
    color: string;
    kind: "granted" | "earned";
    granted_at: Date;
    granted_by: string | null;
  }>(
    `SELECT t.id, t.name, t.description, t.color, t.kind, mt.granted_at, g.display_name AS granted_by
     FROM member_titles mt JOIN titles t ON t.id = mt.title_id LEFT JOIN users g ON g.id = mt.granted_by
     WHERE mt.user_id = $1 ORDER BY mt.granted_at, t.id`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    color: r.color,
    kind: r.kind,
    grantedAt: r.granted_at,
    grantedBy: r.granted_by
  }));
}

/** Holders of some titles, for the Titles page. */
export async function holdersOf(titleIds: number[]): Promise<Map<number, { userId: number; name: string; grantedAt: Date }[]>> {
  const out = new Map<number, { userId: number; name: string; grantedAt: Date }[]>();
  if (!titleIds.length) return out;
  const rows = await query<{ title_id: number; user_id: number; display_name: string; granted_at: Date }>(
    `SELECT mt.title_id, mt.user_id, u.display_name, mt.granted_at FROM member_titles mt JOIN users u ON u.id = mt.user_id
     WHERE mt.title_id = ANY($1) ORDER BY lower(u.display_name)`,
    [titleIds]
  );
  for (const r of rows) out.set(r.title_id, [...(out.get(r.title_id) ?? []), { userId: r.user_id, name: r.display_name, grantedAt: r.granted_at }]);
  return out;
}

/** Names for describe(): every medal and game by id. */
export async function ruleNames(): Promise<{ medals: Map<number, string>; games: Map<number, string> }> {
  const [medals, games] = await Promise.all([
    query<{ id: number; name: string }>("SELECT id, name FROM medals ORDER BY lower(name)"),
    query<{ id: number; title: string }>("SELECT id, title FROM games ORDER BY position, id")
  ]);
  return { medals: new Map(medals.map((m) => [m.id, m.name])), games: new Map(games.map((g) => [g.id, g.title])) };
}
