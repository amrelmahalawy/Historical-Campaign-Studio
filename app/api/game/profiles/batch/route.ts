import { NextResponse, type NextRequest } from "next/server";
import { authenticateGame } from "@/lib/apikeys/auth";
import { BatchBody, bad, readJson, zodMessage } from "@/lib/profiles/api";
import { ProfileLimitError, applyBatch } from "@/lib/profiles/store";

/*
  POST /api/game/profiles/batch  { entries: [{ robloxUserId, xp?, stats? }] } (1–50)
  Adds each player's xp and stat deltas in one transaction
  → { ok: true, updated, versions: { [robloxUserId]: newVersion } }.
*/

export async function POST(req: NextRequest) {
  const caller = await authenticateGame(req);
  if (caller instanceof Response) return caller;

  const raw = await readJson(req);
  if (raw instanceof Response) return raw;
  const body = BatchBody.safeParse(raw);
  if (!body.success) return bad(zodMessage(body.error));

  try {
    const versions = await applyBatch(caller.gameId, body.data.entries);
    return NextResponse.json({ ok: true, updated: Object.keys(versions).length, versions });
  } catch (err) {
    if (err instanceof ProfileLimitError) return bad(err.message);
    throw err;
  }
}
