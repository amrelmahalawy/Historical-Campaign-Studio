import "server-only";
import { after } from "next/server";
import { query } from "@/lib/db";
import { audit, notify } from "@/lib/events";
import { DEFAULT_PROFILE, type GameProfile } from "@/lib/profiles/rules";
import { earnedToGrant, type TitleFacts } from "./rules";

/*
  Grants earned titles whose rules a member now meets. Called when the inputs change (a medal
  awarded, a game profile saved) and when the profile is viewed (at most hourly, for days
  served and newly created titles). Cheap: one query for the earned
  titles the member doesn't hold yet (and nothing more when there are none), one facts query,
  one insert. Additions only: sync never removes a title, earned titles are kept once earned.
*/

type Pending = { id: number; name: string; rule: unknown };

/** Earned titles in use that this member doesn't hold yet. */
async function pendingFor(userId: number): Promise<Pending[]> {
  return query<Pending>(
    `SELECT t.id, t.name, t.rule FROM titles t
     WHERE t.kind = 'earned' AND t.retired_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM member_titles mt WHERE mt.user_id = $1 AND mt.title_id = t.id)`,
    [userId]
  );
}

/**
 * Everything the rules read, in one query: when they joined, their standing medal awards
 * (revoked ones left out) and the game profiles of every Roblox account they linked.
 * With several linked accounts in one game, the higher level and each higher stat count.
 */
export async function factsFor(userId: number): Promise<TitleFacts | null> {
  const rows = await query<{ created_at: Date; medal_ids: number[]; games: { game: number; profile: Partial<GameProfile> }[] }>(
    `SELECT u.created_at,
            ARRAY(SELECT mm.medal_id FROM member_medals mm WHERE mm.user_id = u.id AND mm.revoked_at IS NULL) AS medal_ids,
            COALESCE((
              SELECT json_agg(json_build_object('game', p.game_id, 'profile', p.profile))
              FROM game_profiles p
              WHERE p.roblox_user_id IN (SELECT l.provider_account_id FROM linked_accounts l WHERE l.user_id = u.id AND l.provider = 'roblox')
            ), '[]'::json) AS games
     FROM users u WHERE u.id = $1`,
    [userId]
  );
  const r = rows[0];
  if (!r) return null;
  const games: TitleFacts["games"] = {};
  for (const { game, profile } of r.games) {
    const level = typeof profile?.level === "number" ? profile.level : DEFAULT_PROFILE.level;
    const stats = profile?.stats && typeof profile.stats === "object" ? profile.stats : {};
    const cur = Object.hasOwn(games, game) ? games[game] : { level: 0, stats: {} as Record<string, number> };
    cur.level = Math.max(cur.level, level);
    for (const [k, v] of Object.entries(stats)) {
      if (typeof v === "number") cur.stats[k] = Math.max(Object.hasOwn(cur.stats, k) ? cur.stats[k] : 0, v);
    }
    games[game] = cur;
  }
  return { joinedAt: r.created_at, medalIds: r.medal_ids, games };
}

/** Grant the earned titles this member now meets. Returns the names of any newly earned. */
export async function syncTitles(userId: number): Promise<string[]> {
  const pending = await pendingFor(userId);
  if (!pending.length) return [];
  const facts = await factsFor(userId);
  if (!facts) return [];
  const ids = earnedToGrant(
    pending.map((p) => ({ id: p.id, kind: "earned" as const, rule: p.rule, retired: false })),
    [],
    facts
  );
  if (!ids.length) return [];
  const added = await query<{ title_id: number }>(
    `INSERT INTO member_titles (user_id, title_id) SELECT $1, unnest($2::int[])
     ON CONFLICT (user_id, title_id) DO NOTHING RETURNING title_id`,
    [userId, ids]
  );
  const names = added.map((a) => pending.find((p) => p.id === a.title_id)!.name);
  for (const name of names) {
    await audit(null, "title.earned", "user", userId, { title: name });
    await notify(userId, "title.earned", `You earned the title ${name}`, "Choose it in your account settings to show it under your name.", "/account#profile");
  }
  return names;
}

/** syncTitles that never throws: a title check must never break the save or award it follows. */
export async function syncTitlesSafely(userId: number): Promise<void> {
  try {
    await syncTitles(userId);
  } catch (e) {
    console.error("Title sync failed for user", userId, (e as Error)?.message);
  }
}

/**
 * The check a profile view runs: at most once an hour per member. Claiming the slot and
 * stamping users.titles_checked_at is one statement, so simultaneous views check once.
 * Medal awards and game saves call syncTitlesSafely directly, unthrottled. Never throws.
 */
export async function syncTitlesOnView(userId: number): Promise<void> {
  try {
    const due = await query(
      `UPDATE users SET titles_checked_at = now()
       WHERE id = $1 AND (titles_checked_at IS NULL OR titles_checked_at < now() - interval '1 hour')
       RETURNING id`,
      [userId]
    );
    if (due.length) await syncTitles(userId);
  } catch (e) {
    console.error("Title sync failed for user", userId, (e as Error)?.message);
  }
}

/** Sync the site members who linked these Roblox accounts. Never throws. */
export async function syncLinkedRoblox(robloxUserIds: string[]): Promise<void> {
  if (!robloxUserIds.length) return;
  try {
    const users = await query<{ user_id: number }>(
      "SELECT DISTINCT user_id FROM linked_accounts WHERE provider = 'roblox' AND provider_account_id = ANY($1)",
      [robloxUserIds]
    );
    for (const u of users) await syncTitlesSafely(u.user_id);
  } catch (e) {
    console.error("Title sync for linked players failed", (e as Error)?.message);
  }
}

/**
 * Run after the response is sent, off the game API's hot path. Outside a request (scripts),
 * `after` isn't available, so the work runs straight away instead. Errors are caught and logged.
 */
export function syncLater(robloxUserIds: string[]): void {
  const work = () => syncLinkedRoblox(robloxUserIds);
  try {
    after(work);
  } catch {
    void work();
  }
}
