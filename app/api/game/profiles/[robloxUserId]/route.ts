import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authenticateGame } from "@/lib/apikeys/auth";
import { ROBLOX_USER_ID, bad, readJson, zodMessage } from "@/lib/profiles/api";
import { MAX_VERSION, parseProfile } from "@/lib/profiles/rules";
import { getProfile, memberFor, saveProfile } from "@/lib/profiles/store";

/*
  GET  /api/game/profiles/<robloxUserId>  → { version, profile, member }
  PUT  /api/game/profiles/<robloxUserId>  { version, profile } → { version } | 409 { error, current }
  Scoped to the calling key's game. See docs/roblox-api.md.
*/

export async function GET(req: NextRequest, ctx: RouteContext<"/api/game/profiles/[robloxUserId]">) {
  const caller = await authenticateGame(req);
  if (caller instanceof Response) return caller;
  const { robloxUserId } = await ctx.params;
  if (!ROBLOX_USER_ID.test(robloxUserId)) return bad("robloxUserId must be 1 to 20 digits.");

  const [stored, member] = await Promise.all([getProfile(caller.gameId, robloxUserId), memberFor(robloxUserId)]);
  return NextResponse.json({
    version: stored.version,
    profile: stored.profile,
    member: member && { displayName: member.displayName, faction: member.faction, unit: member.unit, rank: member.rank, roles: member.roles }
  });
}

const PutBody = z.object({
  version: z.number().int("version must be a whole number.").min(0, "version can't be negative.").max(MAX_VERSION, "version is too large."),
  profile: z.unknown()
});

export async function PUT(req: NextRequest, ctx: RouteContext<"/api/game/profiles/[robloxUserId]">) {
  const caller = await authenticateGame(req);
  if (caller instanceof Response) return caller;
  const { robloxUserId } = await ctx.params;
  if (!ROBLOX_USER_ID.test(robloxUserId)) return bad("robloxUserId must be 1 to 20 digits.");

  const raw = await readJson(req);
  if (raw instanceof Response) return raw;
  const body = PutBody.safeParse(raw);
  if (!body.success) return bad(zodMessage(body.error));
  const parsed = parseProfile(body.data.profile);
  if (!parsed.ok) return bad(parsed.error);

  const result = await saveProfile(caller.gameId, robloxUserId, body.data.version, parsed.profile, { keyId: caller.keyId });
  if (!result.ok) {
    return NextResponse.json({ error: "Profile changed since you loaded it.", current: result.current }, { status: 409 });
  }
  return NextResponse.json({ version: result.version });
}
