import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authenticateGame } from "@/lib/apikeys/auth";
import { recordHeartbeat } from "@/lib/games/players";
import { bad, readJson, zodMessage } from "@/lib/profiles/api";

/*
  POST /api/game/heartbeat  { serverId, players }
  Each game server reports every couple of minutes; feeds the live and weekly player counts.
*/

const Body = z.object({
  serverId: z.string().trim().min(1, "serverId is required.").max(64, "serverId is at most 64 characters."),
  players: z.number().int("players must be a whole number.").min(0).max(700, "players is at most 700.")
});

export async function POST(req: NextRequest) {
  const caller = await authenticateGame(req);
  if (caller instanceof Response) return caller;

  const raw = await readJson(req, 4 * 1024);
  if (raw instanceof Response) return raw;
  const body = Body.safeParse(raw);
  if (!body.success) return bad(zodMessage(body.error));

  await recordHeartbeat(caller.gameId, body.data.serverId, body.data.players);
  return NextResponse.json({ ok: true });
}
