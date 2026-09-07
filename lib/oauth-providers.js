const crypto = require("crypto");

function randomString(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

function pkcePair() {
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

const PROVIDERS = {
  discord: {
    usesPKCE: false,
    scope: "identify email",
    authorizeUrl: "https://discord.com/oauth2/authorize",
    tokenUrl: "https://discord.com/api/oauth2/token",
    clientId: () => process.env.DISCORD_CLIENT_ID,
    clientSecret: () => process.env.DISCORD_CLIENT_SECRET,
    extraAuthorizeParams: {},
    async fetchIdentity(accessToken) {
      const res = await fetch("https://discord.com/api/users/@me", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error(`Discord identity fetch failed: ${res.status}`);
      const u = await res.json();
      return {
        providerAccountId: u.id,
        username: u.global_name || u.username,
        avatarUrl: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128` : null
      };
    }
  },
  google: {
    usesPKCE: false,
    scope: "openid email profile",
    authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
    // select_account so linking a second Gmail doesn't just silently re-pick
    // whichever Google account the browser is already signed into.
    extraAuthorizeParams: { prompt: "select_account", access_type: "online" },
    async fetchIdentity(accessToken) {
      const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error(`Google identity fetch failed: ${res.status}`);
      const u = await res.json();
      return {
        providerAccountId: u.sub,
        username: u.email || u.name,
        avatarUrl: u.picture || null
      };
    }
  },
  roblox: {
    usesPKCE: true,
    scope: "openid profile",
    authorizeUrl: "https://apis.roblox.com/oauth/v1/authorize",
    tokenUrl: "https://apis.roblox.com/oauth/v1/token",
    clientId: () => process.env.ROBLOX_CLIENT_ID,
    clientSecret: () => process.env.ROBLOX_CLIENT_SECRET,
    extraAuthorizeParams: {},
    async fetchIdentity(accessToken) {
      const res = await fetch("https://apis.roblox.com/oauth/v1/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!res.ok) throw new Error(`Roblox identity fetch failed: ${res.status}`);
      const u = await res.json();
      // Roblox's userinfo has no avatar claim — sub / name / nickname /
      // preferred_username / profile only.
      return {
        providerAccountId: u.sub,
        username: u.preferred_username || u.nickname || u.name,
        avatarUrl: null
      };
    }
  }
};

function buildAuthorizeUrl(providerName, { redirectUri, state, challenge }) {
  const provider = PROVIDERS[providerName];
  const params = new URLSearchParams({
    client_id: provider.clientId(),
    redirect_uri: redirectUri,
    response_type: "code",
    scope: provider.scope,
    state,
    ...provider.extraAuthorizeParams
  });
  if (provider.usesPKCE) {
    params.set("code_challenge", challenge);
    params.set("code_challenge_method", "S256");
  }
  return `${provider.authorizeUrl}?${params.toString()}`;
}

async function exchangeCode(providerName, { code, redirectUri, verifier }) {
  const provider = PROVIDERS[providerName];
  const body = new URLSearchParams({
    client_id: provider.clientId(),
    client_secret: provider.clientSecret(),
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri
  });
  if (provider.usesPKCE && verifier) {
    body.set("code_verifier", verifier);
  }
  const res = await fetch(provider.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  if (!res.ok) {
    throw new Error(`${providerName} token exchange failed: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

async function fetchIdentity(providerName, accessToken) {
  return PROVIDERS[providerName].fetchIdentity(accessToken);
}

module.exports = {
  PROVIDERS,
  randomString,
  pkcePair,
  buildAuthorizeUrl,
  exchangeCode,
  fetchIdentity
};
