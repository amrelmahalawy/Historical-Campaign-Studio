import { NextResponse, type NextRequest } from "next/server";
import { authenticateGame } from "@/lib/apikeys/auth";
import { ROBLOX_USER_ID, bad } from "@/lib/profiles/api";
import { memberFor } from "@/lib/profiles/store";

/*
  GET /api/game/players/<robloxUserId>
  → { displayName, faction, unit, rank, roles } for the site member who linked
  this Roblox account, so the game can team players and show rank tags.
  404 when no site account is linked.
*/

export async function GET(req: NextRequest, ctx: RouteContext<"/api/game/players/[robloxUserId]">) {
  const caller = await authenticateGame(req);
  if (caller instanceof Response) return caller;
  const { robloxUserId } = await ctx.params;
  if (!ROBLOX_USER_ID.test(robloxUserId)) return bad("robloxUserId must be 1 to 20 digits.");

  const member = await memberFor(robloxUserId);
  if (!member) return NextResponse.json({ error: "No site account is linked to that Roblox user." }, { status: 404 });
  return NextResponse.json({
    displayName: member.displayName,
    faction: member.faction,
    unit: member.unit,
    rank: member.rank,
    roles: member.roles
  });
}
