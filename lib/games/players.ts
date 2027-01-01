import "server-only";
import { unstable_cache } from "next/cache";
import { one, query } from "@/lib/db";

/*
  Live player counts from game server heartbeats. Each server reports
  { serverId, players } every couple of minutes; a server that hasn't
  reported for 10 minutes no longer counts as live.
*/

/** Upserts this server's count, then raises today's (UTC) peak to the current live total if higher. */
export async function recordHeartbeat(gameId: number, serverId: string, players: number) {
  await query(
    `INSERT INTO game_heartbeats (game_id, server_id, players, seen_at) VALUES ($1, $2, $3, now())
     ON CONFLICT (game_id, server_id) DO UPDATE SET players = EXCLUDED.players, seen_at = now()`,
    [gameId, serverId, players]
  );
  await query(
    `INSERT INTO game_player_peaks (game_id, day, peak)
     SELECT $1, (now() AT TIME ZONE 'UTC')::date, COALESCE(SUM(players), 0)::int
     FROM game_heartbeats WHERE game_id = $1 AND seen_at > now() - interval '10 minutes'
     ON CONFLICT (game_id, day) DO UPDATE SET peak = GREATEST(game_player_peaks.peak, EXCLUDED.peak)`,
    [gameId]
  );
  // Servers that shut down never say goodbye; forget them after a day.
  await query("DELETE FROM game_heartbeats WHERE game_id = $1 AND seen_at < now() - interval '1 day'", [gameId]);
}

/** live: players on servers seen in the last 10 minutes. weekPeak: highest daily peak over the last 7 days. */
export async function playerCount(gameId: number): Promise<{ live: number; weekPeak: number }> {
  const row = await one<{ live: number; week_peak: number }>(
    `SELECT
       (SELECT COALESCE(SUM(players), 0)::int FROM game_heartbeats
          WHERE game_id = $1 AND seen_at > now() - interval '10 minutes') AS live,
       (SELECT COALESCE(MAX(peak), 0)::int FROM game_player_peaks
          WHERE game_id = $1 AND day > (now() AT TIME ZONE 'UTC')::date - 7) AS week_peak`,
    [gameId]
  );
  return { live: row?.live ?? 0, weekPeak: row?.week_peak ?? 0 };
}

const cachedPlayerCount = unstable_cache((gameId: number) => playerCount(gameId), ["games:players"], {
  revalidate: 60,
  tags: ["game-players"]
});

/** playerCount for public pages: cached for a minute, so a busy landing page doesn't query on every visit. */
export async function publicPlayerCount(gameId: number): Promise<{ live: number; weekPeak: number }> {
  return cachedPlayerCount(gameId);
}
