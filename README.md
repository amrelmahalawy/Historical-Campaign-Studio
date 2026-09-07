# Historical Campaign Studio — platform

The full thing: a public site with dashboard-managed tabs, forums, a hiring
pipeline, announcements, and accounts that support Discord + Google + Roblox,
including multiple linked accounts (alts) per person. Custom roles with
Discord-style toggleable permissions control who can do what.

No build step — plain HTML/CSS/JS frontend, one Express backend, one SQLite
file (`data/hcs.sqlite`) that's created automatically the first time you run it.

## How the pieces fit together

- **`server.js`** — boots everything: sessions, static file serving, and all
  the API routers under `/api/*` and `/auth/*`.
- **`db/schema.sql`** + **`db/index.js`** — the whole data model (users,
  linked accounts, roles, tabs, announcements, forums, applications), created
  on first boot. A starter "Owner" role, a "General" forum category, and
  Announcements/Forums tabs are seeded automatically.
- **`lib/permissions.js`** — the fixed list of permission keys roles can be
  built from (see below).
- **`public/`** — every page is plain HTML. `main.js` injects the shared nav
  and footer and asks `/api/tabs` which nav links to show. `tab.html` is a
  generic renderer for custom-content, announcements, and application-form
  tabs; forums have their own pages.
- **`public/dashboard.html`** — a separate app shell (sidebar + panels) for
  everything staff manage: tabs, announcements, forums, applications, roles,
  members. It's the same server, just a different page — no separate
  deployment needed.

## 1. Run it

```bash
npm install
cp .env.example .env
```

Fill in `.env`:
- `SESSION_SECRET` — any random string.
- `BASE_URL` — `http://localhost:3000` for local dev.
- The Discord/Google/Roblox client ID + secret pairs (see below) — the site
  runs fine without them, you just can't sign in until at least one is set.

```bash
npm run dev
```

**The first account that ever signs in automatically becomes Owner** with
every permission — that's how you bootstrap access to the dashboard on a
brand-new database. After that, use the dashboard's Roles panel to build out
real roles for everyone else.

If something goes wrong with that (e.g. you tested with a throwaway account),
recover with:
```bash
npm run make-owner              # lists every user and their id
npm run make-owner -- <userId>  # promotes that user to Owner
```

## 2. Set up the three login providers

Each is optional independently — set up just Discord first if you want,
add the others later.

### Discord
1. <https://discord.com/developers/applications> → **New Application**.
2. **OAuth2** tab → add redirect: `http://localhost:3000/auth/discord/callback`
3. Copy Client ID / Secret into `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET`.

### Google (for linking Gmail)
1. <https://console.cloud.google.com/apis/credentials> → **Create Credentials
   → OAuth client ID** → Application type: **Web application**.
2. Add redirect: `http://localhost:3000/auth/google/callback`
3. You'll also need to configure the **OAuth consent screen** (External is
   fine) — it can stay in "Testing" mode while you're the only user; add your
   own Google account as a test user if prompted.
4. Copy Client ID / Secret into `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.

### Roblox
1. <https://create.roblox.com/dashboard/credentials> → **OAuth 2.0 Apps** → **Create app**.
2. Add redirect: `http://localhost:3000/auth/roblox/callback`
3. Request scopes `openid` and `profile`.
4. Copy Client ID / Secret into `ROBLOX_CLIENT_ID` / `ROBLOX_CLIENT_SECRET`.

**Heads up:** Roblox's OAuth only returns an ID and username, never an
avatar — that's a Roblox limitation, so Roblox-linked accounts show initials
instead of a photo everywhere in the UI.

Restart the server after editing `.env`.

## 3. How roles and permissions work

Permissions are a fixed list (in `lib/permissions.js`), and roles are just a
name + color + whichever of those permissions you turn on — exactly like
Discord role permissions:

| Permission | Lets a role... |
|---|---|
| `dashboard.access` | Open the dashboard at all |
| `roles.manage` | Create/edit/delete roles |
| `users.manage` | View members, assign/remove their roles |
| `tabs.manage` | Create/edit/delete nav tabs and their content |
| `announcements.manage` | Post/edit/delete announcements |
| `forums.manage` | Pin/lock/delete threads, manage categories |
| `applications.manage` | Build and edit application forms |
| `applications.review` | View submissions and accept/reject them |

A role needs `dashboard.access` for its members to open the dashboard at
all — the other permissions control which panels they actually see once
inside. The Owner role (auto-created, can't be deleted) has every
permission and can't be edited away by accident. Assign roles to people
from **Dashboard → Members**.

## 4. How dynamic tabs work

Every nav link besides Home comes from **Dashboard → Site tabs**. Each tab
has:
- a **type** — a custom HTML content block, a list of announcements, a link
  into the forums, or a specific application form;
- a **visibility** — public, any signed-in member, or gated to one specific
  role (e.g. only people with the "Recruiter" role see the "Recruiter
  Notes" tab).

To put a hiring or division-signup form on the site: build it in
**Dashboard → Applications**, then create a tab in **Dashboard → Site tabs**
of type "Application form" pointing at it.

## 5. Linking accounts and alts

From `/account.html`, a signed-in user can link Discord, Google, and Roblox
to their one profile, and can link more than one of the *same* provider
(e.g. a main Roblox and an alt) — each shows up as a separate row. Linking
requires being signed in first (link buttons redirect through
`?mode=link`), and you can't unlink your last remaining account, since
there's no password fallback — OAuth accounts are the only way in.

One real limitation worth knowing: getting a provider to show its account
picker for a *second* account (rather than silently reusing whichever one
your browser is already signed into) is up to that provider. Google
supports it well (`prompt=select_account` is already wired up). Discord and
Roblox don't reliably offer a switcher mid-flow — the practical workaround
is signing into the alt account on discord.com / roblox.com in another tab
first, then clicking "Link" here.

## 6. Deploying

This is a normal long-running Node process with a SQLite file on local
disk, so it wants a host that keeps both alive — **Render, Railway,
Fly.io, or a small VPS**. Set the same environment variables as `.env`,
start command `npm start`, and mount `data/` as a persistent volume if your
host wipes the filesystem on redeploy (Render and Railway both support
this — look for "persistent disk" / "volumes" in their docs).

Vercel specifically won't work well here: serverless functions don't keep a
writable local SQLite file between invocations. If you need Vercel, this
would need to move to a hosted Postgres (Neon, Vercel Postgres) instead of
SQLite — a real rewrite of the `db/` layer, not a config change.

Whichever host you pick, add the production callback URLs
(`https://your-domain/auth/<provider>/callback`) to all three OAuth app
dashboards, and set `BASE_URL` to match.

## 7. A couple of things to know before you rely on this

- **Custom tab content is trusted HTML.** Whatever staff type into a
  "custom content" tab in the dashboard renders as raw HTML on the site —
  that's intentional (so you can add formatting, links, embeds), but it
  means only people you'd trust with `tabs.manage` should have it. Forum
  posts and application answers are the opposite — always escaped, never
  rendered as HTML, since anyone can submit those.
- **No email/password login exists on purpose** — every account is an
  OAuth identity, which is why unlinking your last linked account is
  blocked.
- **Sessions are in-memory** (Express's default store), so everyone gets
  signed out if the server restarts. Fine for now; if that becomes
  annoying, swap in a persistent session store (e.g. `connect-sqlite3`)
  backed by the same database file.
