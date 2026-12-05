import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createSession, getCurrentUser } from "@/lib/auth";
import { one, query, transaction } from "@/lib/db";
import { audit } from "@/lib/events";
import { baseUrl, exchangeCode, isProvider, openState } from "@/lib/oauth";

const MAX_LINKS_PER_PROVIDER = 5;

export async function GET(req: NextRequest, ctx: RouteContext<"/auth/[provider]/callback">) {
  const { provider } = await ctx.params;
  const back = (path: string) => NextResponse.redirect(new URL(path, baseUrl()));
  if (!isProvider(provider)) return back("/login?error=unknown_provider");

  const jar = await cookies();
  const pending = openState(jar.get("hcs_oauth")?.value);
  jar.delete({ name: "hcs_oauth", path: "/auth" });

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!pending || pending.p !== provider || pending.state !== state) return back("/login?error=state_mismatch");
  if (!code) return back(pending.mode === "link" ? "/account?error=cancelled" : "/login?error=cancelled");

  let identity;
  try {
    identity = await exchangeCode(provider, code, pending.verifier);
  } catch (err) {
    console.error(`${provider} OAuth failed:`, err);
    return back(pending.mode === "link" ? `/account?error=${provider}_failed` : `/login?error=${provider}_failed`);
  }

  const existing = await one<{ id: number; user_id: number }>(
    "SELECT id, user_id FROM linked_accounts WHERE provider = $1 AND provider_account_id = $2",
    [provider, identity.providerAccountId]
  );

  // ---- Link another account to the signed-in profile -------------------
  if (pending.mode === "link") {
    const me = await getCurrentUser();
    if (!me) return back("/login?error=must_be_signed_in");
    if (existing && existing.user_id !== me.id) return back("/account?error=linked_elsewhere");
    if (existing) {
      await query("UPDATE linked_accounts SET username = $1, avatar_url = $2 WHERE id = $3", [
        identity.username,
        identity.avatarUrl,
        existing.id
      ]);
      return back("/account?linked=refreshed");
    }
    const count = (
      await one<{ n: number }>("SELECT COUNT(*)::int AS n FROM linked_accounts WHERE user_id = $1 AND provider = $2", [me.id, provider])
    )!.n;
    if (count >= MAX_LINKS_PER_PROVIDER) return back("/account?error=too_many");
    const row = await one<{ id: number }>(
      `INSERT INTO linked_accounts (user_id, provider, provider_account_id, username, avatar_url, label)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [me.id, provider, identity.providerAccountId, identity.username, identity.avatarUrl, count > 0 ? `Alt ${count + 1}` : null]
    );
    await audit(me.id, "account.link", "linked_account", row!.id, { provider });
    return back("/account?linked=1");
  }

  // ---- Sign in with Discord --------------------------------------------
  if (existing) {
    await query("UPDATE linked_accounts SET username = $1, avatar_url = $2 WHERE id = $3", [
      identity.username,
      identity.avatarUrl,
      existing.id
    ]);
    await query("UPDATE users SET avatar_url = COALESCE($1, avatar_url) WHERE id = $2", [identity.avatarUrl, existing.user_id]);
    await createSession(existing.user_id);
    await audit(existing.user_id, "auth.login", "user", existing.user_id, { provider });
    return back(pending.next);
  }

  // New member. Staff can close sign-ups; the very first account on a fresh
  // site still gets in (it becomes the owner).
  const closed = await one<{ value: string | null }>("SELECT value FROM site_settings WHERE key = 'signups_open'");
  if (closed?.value === "0" && (await one("SELECT 1 FROM users LIMIT 1"))) return back("/login?error=signups_closed");

  const { userId, isOwner } = await transaction(async (tx) => {
    await tx.query("LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE");
    const first = (await tx.query("SELECT NOT EXISTS (SELECT 1 FROM users) AS first")).rows[0].first as boolean;
    const u = await tx.query("INSERT INTO users (display_name, avatar_url, is_owner) VALUES ($1, $2, $3) RETURNING id", [
      identity.username.slice(0, 60),
      identity.avatarUrl,
      first
    ]);
    const id = u.rows[0].id as number;
    await tx.query(
      "INSERT INTO linked_accounts (user_id, provider, provider_account_id, username, avatar_url) VALUES ($1, $2, $3, $4, $5)",
      [id, provider, identity.providerAccountId, identity.username, identity.avatarUrl]
    );
    return { userId: id, isOwner: first };
  });

  await createSession(userId);
  await audit(userId, "auth.signup", "user", userId, { provider, owner: isOwner });
  return back(isOwner ? "/dashboard?welcome=owner" : pending.next === "/" ? "/account?welcome=1" : pending.next);
}
