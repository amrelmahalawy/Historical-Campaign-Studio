import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export type Provider = "discord" | "google" | "roblox";
export const PROVIDERS: Provider[] = ["discord", "google", "roblox"];
/** Discord is the only way to sign in; Google and Roblox can only be linked. */
export const LOGIN_PROVIDERS: Provider[] = ["discord"];

export function isProvider(p: string): p is Provider {
  return (PROVIDERS as string[]).includes(p);
}

type Identity = { providerAccountId: string; username: string; avatarUrl: string | null };

const config: Record<
  Provider,
  {
    scope: string;
    authorizeUrl: string;
    tokenUrl: string;
    clientId: () => string | undefined;
    clientSecret: () => string | undefined;
    extra?: Record<string, string>;
    identity: (token: string) => Promise<Identity>;
  }
> = {
  discord: {
    scope: "identify",
    authorizeUrl: "https://discord.com/oauth2/authorize",
    tokenUrl: "https://discord.com/api/oauth2/token",
    clientId: () => process.env.DISCORD_CLIENT_ID,
    clientSecret: () => process.env.DISCORD_CLIENT_SECRET,
    async identity(token) {
      const res = await fetch("https://discord.com/api/users/@me", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Discord identity ${res.status}`);
      const u = await res.json();
      return {
        providerAccountId: String(u.id),
        username: u.global_name || u.username,
        avatarUrl: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128` : null
      };
    }
  },
  google: {
    scope: "openid email profile",
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
    extra: { prompt: "select_account", access_type: "online" },
    async identity(token) {
      const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Google identity ${res.status}`);
      const u = await res.json();
      return { providerAccountId: String(u.sub), username: u.email || u.name, avatarUrl: u.picture || null };
    }
  },
  roblox: {
    scope: "openid profile",
    authorizeUrl: "https://apis.roblox.com/oauth/v1/authorize",
    tokenUrl: "https://apis.roblox.com/oauth/v1/token",
    clientId: () => process.env.ROBLOX_CLIENT_ID,
    clientSecret: () => process.env.ROBLOX_CLIENT_SECRET,
    async identity(token) {
      const res = await fetch("https://apis.roblox.com/oauth/v1/userinfo", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Roblox identity ${res.status}`);
      const u = await res.json();
      return { providerAccountId: String(u.sub), username: u.preferred_username || u.nickname || u.name, avatarUrl: u.picture || null };
    }
  }
};

export function isConfigured(p: Provider) {
  return Boolean(config[p].clientId() && config[p].clientSecret());
}

export function baseUrl() {
  return (process.env.BASE_URL || "http://localhost:3000").trim().replace(/\/$/, "");
}

export const redirectUri = (p: Provider) => `${baseUrl()}/auth/${p}/callback`;

export function pkcePair() {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function authorizeUrl(p: Provider, state: string, challenge: string) {
  const c = config[p];
  const params = new URLSearchParams({
    client_id: c.clientId()!,
    redirect_uri: redirectUri(p),
    response_type: "code",
    scope: c.scope,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    ...c.extra
  });
  return `${c.authorizeUrl}?${params}`;
}

export async function exchangeCode(p: Provider, code: string, verifier: string): Promise<Identity> {
  const c = config[p];
  const res = await fetch(c.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: c.clientId()!,
      client_secret: c.clientSecret()!,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri(p),
      code_verifier: verifier
    })
  });
  if (!res.ok) throw new Error(`${p} token exchange ${res.status}`);
  const tokens = await res.json();
  return c.identity(tokens.access_token);
}

// ---- Signed, short-lived state cookie ------------------------------------

const globalForSecret = globalThis as unknown as { hcsDevSecret?: string };

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to at least 32 random characters in production.");
  }
  // Development only: a random per-process secret (sign-ins in flight break on restart).
  globalForSecret.hcsDevSecret ??= randomBytes(32).toString("hex");
  return globalForSecret.hcsDevSecret;
}

export type OAuthState = { p: Provider; mode: "login" | "link"; state: string; verifier: string; next: string; exp: number };

export function sealState(data: OAuthState): string {
  const body = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function openState(value: string | undefined): OAuthState | null {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as OAuthState;
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

/** Only same-site paths are allowed as post-login destinations. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  return next.slice(0, 300);
}
