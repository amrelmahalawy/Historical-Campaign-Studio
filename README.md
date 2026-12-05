# Historical Campaign Studio platform

The community site for a WWII Roblox studio: a campaign-map home page, factions
and unit rosters, game pages with patch notes, forums, applications, member
service records, and a staff dashboard to run all of it.

Built with Next.js 16 (App Router, Server Actions), React 19, Tailwind CSS 4,
and Neon Postgres.

## Running it

```bash
npm install
npm run db:migrate   # creates tables and default content (safe to re-run)
npm run dev          # http://localhost:3000
```

The first person to sign in with Discord on an empty database becomes the
owner. To make someone else an owner later:

```bash
npm run make-owner -- 12              # by member id (the number in /profile/12)
npm run make-owner -- "Display Name"
```

Other scripts: `npm run build`, `npm start`, `npm run typecheck`.

## Configuration

Copy `.env.example` to `.env`. `neon deploy` fills in the database variables.

| Variable | What it's for |
| --- | --- |
| `DATABASE_URL` | Pooled Neon connection, used by the app |
| `DATABASE_URL_UNPOOLED` | Direct connection, used by migrations |
| `BASE_URL` | Public address, used for OAuth redirects |
| `SESSION_SECRET` | Signs the OAuth state cookie; 32+ characters, required in production |
| `DISCORD_CLIENT_ID` / `_SECRET` | Sign-in (the only sign-in method) |
| `GOOGLE_…`, `ROBLOX_…` | Optional accounts members can link |
| `GAME_API_KEY` | Lets the Roblox game report stats |
| `APPLICATIONS_WEBHOOK_URL`, `DIVISION_WEBHOOK_URL`, `CAREER_WEBHOOK_URL` | Optional Discord webhooks |

OAuth redirect URIs to register with each provider: `{BASE_URL}/auth/{discord|google|roblox}/callback`.

### Game stats API

The game server reports match results:

```
POST /api/game/stats
x-api-key: <GAME_API_KEY>
{ "robloxUserId": 123, "kills": 4, "deaths": 2, "assists": 1, "win": true, "playtimeMinutes": 12 }
```

Values are added to the member's totals. Accounts that haven't linked Roblox
get a `202` and are skipped.

## Moving from the old Express/SQLite version

`npm run db:import` copies `data/hcs.sqlite` into an empty Postgres database,
keeping every id. Old HTML text blocks are converted to Markdown and old
sessions are dropped (everyone signs in again). Old URLs such as
`/login.html` and `/thread/9` redirect to their new homes.

## How permissions work

- Every role has a **rank** (0–254). Owners outrank everything.
- Staff can only create, edit, or hand out roles ranked **below** their own,
  and only with permissions they hold themselves. Permissions they don't hold
  stay exactly as they were when they edit a role.
- Staff can only change roles, warnings, or medals for members ranked below
  them, and never their own.
- A role with "Manage factions" can be **limited to one unit**. That person
  then manages the unit and everything under it: roster, staff, sub-units, and
  applications for those units. Moving or deleting the unit at the top of their
  scope needs a higher manager.
- Every staff change, sign-in, and account link is written to the audit log.

## Security notes

- Sessions are random tokens; only their SHA-256 hash is stored, and each
  sign-in issues a fresh one. Sign-out is POST-only.
- OAuth uses PKCE and a signed, 10-minute state cookie.
- All user and staff content is Markdown with raw HTML disabled. Links and
  images must be `https://` or site-relative.
- The public member list and profiles never expose Google emails; Discord and
  Roblox names show only to signed-in members.
- Discord webhooks are sent with mentions disabled.

### Purging the old database from git history

Before this branch, `data/hcs.sqlite*` was committed. The files are now
untracked, but earlier commits still contain them. To remove them from
history (this rewrites commits, so coordinate with anyone else who has a
clone):

```bash
pip install git-filter-repo
git filter-repo --path data/hcs.sqlite --path data/hcs.sqlite-shm --path data/hcs.sqlite-wal --invert-paths
git push --force-with-lease origin --all
```

Then rotate any secrets that were ever committed alongside them.
