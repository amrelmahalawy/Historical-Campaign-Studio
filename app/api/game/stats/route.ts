import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authenticateGame } from "@/lib/apikeys/auth";
import { one, query } from "@/lib/db";
import { bad, readJson, robloxUserId, zodMessage } from "@/lib/profiles/api";
import { ProfileLimitError, applyBatch } from "@/lib/profiles/store";

/*
  The original match-stats endpoint, kept so existing game scripts keep working.
  Header:  x-api-key: <an API key from Dashboard → API keys, or the legacy GAME_API_KEY>
  Body:    { robloxUserId, kills?, deaths?, assists?, win?, loss?, playtimeMinutes? }
  Values are deltas. They are added to the player's game profile as one batch
  entry (see /api/game/profiles/batch) and, when the Roblox account is linked,
  to the member's service record totals as before.
*/

const count = z.coerce.number().int().min(0).max(10_000).default(0);

const Body = z.object({
  robloxUserId,
  kills: count,
  deaths: count,
  assists: count,
  win: z.boolean().default(false),
  loss: z.boolean().default(false),
  playtimeMinutes: z.coerce.number().int().min(0).max(24 * 60).default(0)
});

export async function POST(req: NextRequest) {
  const caller = await authenticateGame(req);
  if (caller instanceof Response) return caller;

  const raw = await readJson(req, 8 * 1024);
  if (raw instanceof Response) return raw;
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return bad(zodMessage(parsed.error));
  const b = parsed.data;

  const all: Record<string, number> = {
    kills: b.kills,
    deaths: b.deaths,
    assists: b.assists,
    wins: b.win ? 1 : 0,
    losses: b.loss ? 1 : 0,
    playtime_minutes: b.playtimeMinutes
  };
  const stats = Object.fromEntries(Object.entries(all).filter(([, v]) => v !== 0));
  // All zeros changes nothing; don't create a profile or bump its version for it.
  if (Object.keys(stats).length > 0) {
    try {
      await applyBatch(caller.gameId, [{ robloxUserId: b.robloxUserId, stats }]);
    } catch (err) {
      if (err instanceof ProfileLimitError) return bad(err.message);
      throw err;
    }
  }

  const link = await one<{ user_id: number }>(
    "SELECT user_id FROM linked_accounts WHERE provider = 'roblox' AND provider_account_id = $1",
    [b.robloxUserId]
  );
  if (!link) {
    return NextResponse.json(
      { ok: true, linked: false, note: "Saved to the game profile. This Roblox account isn't linked to a site profile yet, so the service record wasn't updated." },
      { status: 202 }
    );
  }

  await query(
    `INSERT INTO member_stats (user_id, kills, deaths, assists, wins, losses, playtime_minutes, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, now())
     ON CONFLICT (user_id) DO UPDATE SET
       kills = member_stats.kills + EXCLUDED.kills,
       deaths = member_stats.deaths + EXCLUDED.deaths,
       assists = member_stats.assists + EXCLUDED.assists,
       wins = member_stats.wins + EXCLUDED.wins,
       losses = member_stats.losses + EXCLUDED.losses,
       playtime_minutes = member_stats.playtime_minutes + EXCLUDED.playtime_minutes,
       updated_at = now()`,
    [link.user_id, b.kills, b.deaths, b.assists, all.wins, all.losses, b.playtimeMinutes]
  );

  return NextResponse.json({ ok: true, linked: true });
}
