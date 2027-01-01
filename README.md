# Historical Campaign Studio platform

The community site for a WWII Roblox studio: a live battle on the home page,
animated maps of the war's campaigns, game pages with version timelines,
factions and unit rosters, a feed, forums, applications, member service records
with medals and dog tags, and a staff console with task boards and releases.

Built with Next.js 16 (App Router, Server Actions), React 19, Tailwind CSS 4,
Neon Postgres and Neon Object Storage.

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

Other scripts: `npm run build`, `npm start`, `npm test`, `npm run typecheck`.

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
| `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Neon Object Storage, for uploaded pictures |
| `CRON_SECRET` | Lets Vercel Cron run the nightly clean-up of unused uploads; 16+ random characters |
| `GAME_API_KEY` | Old single key for the Roblox game. New servers use keys from the console (Dashboard, API keys) |
| `APPLICATIONS_WEBHOOK_URL`, `DIVISION_WEBHOOK_URL`, `CAREER_WEBHOOK_URL` | Optional Discord webhooks |

OAuth redirect URIs to register with each provider: `{BASE_URL}/auth/{discord|google|roblox}/callback`.

### Roblox game API

Game servers save player profiles, report stats and send live player counts.
Keys are made in the console, one per game. The endpoints, limits and a Luau
example are in [docs/roblox-api.md](docs/roblox-api.md).

## Deploying to Vercel

`vercel.json` runs the site in Frankfurt (`fra1`), next to the Neon database,
and schedules the nightly upload clean-up.

1. Import the repository in Vercel. The framework preset is Next.js; the build
   command and output need no changes.
2. In Project Settings, Environment Variables, add every variable from the
   table above for Production. Set `BASE_URL` to the site's `https://` address,
   and use new values for `SESSION_SECRET` and `CRON_SECRET`.
3. Run `npm run db:migrate` against the production database before the first
   deploy, and again after any change in `db/migrations`.
4. At Discord, Google and Roblox, add the redirect address
   `{BASE_URL}/auth/{provider}/callback`.
5. Deploy, sign in with Discord, and upload a picture to check storage.

Vercel's free Hobby plan is for non-commercial use. A studio that earns from
its games should check the terms or use Pro.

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
