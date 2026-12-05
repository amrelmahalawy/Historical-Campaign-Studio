import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, secureCookies } from "@/lib/auth";
import { LOGIN_PROVIDERS, authorizeUrl, baseUrl, isConfigured, isProvider, pkcePair, safeNext, sealState } from "@/lib/oauth";

export async function GET(req: NextRequest, ctx: RouteContext<"/auth/[provider]/start">) {
  const { provider } = await ctx.params;
  const back = (path: string) => NextResponse.redirect(new URL(path, baseUrl()));

  if (!isProvider(provider)) return back("/login?error=unknown_provider");
  const mode = req.nextUrl.searchParams.get("mode") === "link" ? "link" : "login";
  const next = safeNext(req.nextUrl.searchParams.get("next"));

  if (mode === "login" && !LOGIN_PROVIDERS.includes(provider)) return back("/login?error=discord_only");
  if (mode === "link" && !(await getCurrentUser())) return back("/login?error=must_be_signed_in");
  if (!isConfigured(provider)) return back(`/login?error=${provider}_not_configured`);

  const state = randomBytes(16).toString("base64url");
  const { verifier, challenge } = pkcePair();
  const jar = await cookies();
  jar.set("hcs_oauth", sealState({ p: provider, mode, state, verifier, next, exp: Date.now() + 10 * 60_000 }), {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/auth",
    maxAge: 600
  });

  return NextResponse.redirect(authorizeUrl(provider, state, challenge));
}
