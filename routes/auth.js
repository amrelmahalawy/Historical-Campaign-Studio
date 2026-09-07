const express = require("express");
const db = require("../db");
const { requireLogin } = require("../middleware/auth");
const { publicUser } = require("../lib/users");
const {
  PROVIDERS,
  randomString,
  pkcePair,
  buildAuthorizeUrl,
  exchangeCode,
  fetchIdentity
} = require("../lib/oauth-providers");

const router = express.Router();
const BASE_URL = () => process.env.BASE_URL || "http://localhost:3000";

function assertKnownProvider(req, res, next) {
  if (!PROVIDERS[req.params.provider]) {
    return res.status(404).send("Unknown provider.");
  }
  next();
}

router.get("/:provider/start", assertKnownProvider, (req, res) => {
  const provider = req.params.provider;
  const mode = req.query.mode === "link" ? "link" : "login";

  if (mode === "link" && !req.session.userId) {
    return res.redirect("/login.html?error=must_be_signed_in");
  }
  if (!PROVIDERS[provider].clientId()) {
    return res.status(500).send(`${provider} OAuth is not configured. See .env.example.`);
  }

  const state = randomString(16);
  req.session.oauth = { provider, mode, state };

  const authParams = { redirectUri: `${BASE_URL()}/auth/${provider}/callback`, state };

  if (PROVIDERS[provider].usesPKCE) {
    const { verifier, challenge } = pkcePair();
    req.session.oauth.verifier = verifier;
    authParams.challenge = challenge;
  }

  res.redirect(buildAuthorizeUrl(provider, authParams));
});

router.get("/:provider/callback", assertKnownProvider, async (req, res) => {
  const provider = req.params.provider;
  const { code, state } = req.query;
  const pending = req.session.oauth;

  if (!pending || pending.provider !== provider || pending.state !== state) {
    return res.redirect("/login.html?error=state_mismatch");
  }
  const { mode, verifier } = pending;
  delete req.session.oauth;

  if (!code) {
    return res.redirect(`/login.html?error=${provider}_denied`);
  }

  try {
    const tokens = await exchangeCode(provider, {
      code,
      redirectUri: `${BASE_URL()}/auth/${provider}/callback`,
      verifier
    });
    const identity = await fetchIdentity(provider, tokens.access_token);

    const existing = db
      .prepare("SELECT * FROM linked_accounts WHERE provider = ? AND provider_account_id = ?")
      .get(provider, identity.providerAccountId);

    if (mode === "link") {
      if (!req.session.userId) {
        return res.redirect("/login.html?error=must_be_signed_in");
      }
      if (existing && existing.user_id !== req.session.userId) {
        return res.redirect("/account.html?error=already_linked_elsewhere");
      }
      if (!existing) {
        const alreadySameProviderCount = db
          .prepare("SELECT COUNT(*) AS n FROM linked_accounts WHERE user_id = ? AND provider = ?")
          .get(req.session.userId, provider).n;
        const label = alreadySameProviderCount > 0 ? `${provider} (alt ${alreadySameProviderCount + 1})` : null;

        db.prepare(
          `INSERT INTO linked_accounts (user_id, provider, provider_account_id, username, avatar_url, label)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(req.session.userId, provider, identity.providerAccountId, identity.username, identity.avatarUrl, label);
      }
      return res.redirect("/account.html?linked=1");
    }

    // mode === "login"
    if (existing) {
      req.session.userId = existing.user_id;
      return res.redirect("/index.html");
    }

    const isFirstUserEver = db.prepare("SELECT COUNT(*) AS n FROM users").get().n === 0;

    const insertUser = db
      .prepare("INSERT INTO users (display_name, avatar_url, is_owner) VALUES (?, ?, ?)")
      .run(identity.username, identity.avatarUrl, isFirstUserEver ? 1 : 0);
    const userId = insertUser.lastInsertRowid;

    db.prepare(
      `INSERT INTO linked_accounts (user_id, provider, provider_account_id, username, avatar_url)
       VALUES (?, ?, ?, ?, ?)`
    ).run(userId, provider, identity.providerAccountId, identity.username, identity.avatarUrl);

    req.session.userId = userId;
    res.redirect(isFirstUserEver ? "/dashboard.html?welcome=owner" : "/index.html");
  } catch (err) {
    console.error(`${provider} OAuth error:`, err);
    res.redirect(`/login.html?error=${provider}_failed`);
  }
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/index.html"));
});

router.get("/session", (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const user = publicUser(req.session.userId);
  if (!user) {
    req.session.destroy(() => {});
    return res.json({ user: null });
  }
  res.json({ user });
});

router.post("/unlink", requireLogin, (req, res) => {
  const { linkedAccountId } = req.body || {};
  const account = db
    .prepare("SELECT * FROM linked_accounts WHERE id = ? AND user_id = ?")
    .get(linkedAccountId, req.session.userId);
  if (!account) return res.status(404).json({ error: "Linked account not found." });

  const totalLinked = db
    .prepare("SELECT COUNT(*) AS n FROM linked_accounts WHERE user_id = ?")
    .get(req.session.userId).n;
  if (totalLinked <= 1) {
    return res.status(400).json({ error: "You need at least one linked account to sign in." });
  }

  db.prepare("DELETE FROM linked_accounts WHERE id = ?").run(linkedAccountId);
  res.json({ ok: true });
});

module.exports = router;
