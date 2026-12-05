# HCS Platform Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild HCS around a live-battle landing page, labelled games with version timelines, a one-console staff dashboard with Planner/Releaser and chain-of-command Management Tasks, historically sourced map features, a measured speed pass, and a Vercel deployment with free screenshot storage.

**Architecture:** Next.js 16 App Router on Vercel, Neon Postgres for rows, Neon Object Storage (S3 API) for images. Business rules that decide who may do what (task hand-off, sign-off, status moves, version ordering, map feature dates) live in pure TypeScript modules with no database or `server-only` imports, so they are unit-tested; server actions load data, call those rules, and write. Public reads are cached with `unstable_cache` and tags (Cache Components stays off: every page reads the session cookie).

**Tech Stack:** Next.js 16.5, React 19.3, TypeScript, Tailwind v4, `pg`, zod, `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`, d3-geo, `tsx` + `node:test` for tests.

**Spec:** `docs/superpowers/specs/2026-12-05-hcs-overhaul-design.md`

## Global Constraints

- Read the relevant page in `node_modules/next/dist/docs/` before using any Next.js API (AGENTS.md). Caching uses the previous model: `docs/app/guides/caching-without-cache-components.md`.
- Never print, log or paste `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_SECRET_ACCESS_KEY` or any OAuth secret. If a browser sign-in opens (Neon, Vercel), stop and ask the owner to finish it.
- Do not commit, stage or stash anything (`git commit`, `git add`, `git stash` are off limits): the owner commits. "Checkpoint" steps mean: `npm run typecheck` and `npm test` pass (and `npm run build` where the step says so).
- Schema changes go in new files under `db/migrations/` and run with `npm run db:migrate`; never at app start.
- Game labels, exactly: Announced, In development, Early access, Released, Retired. Release kinds: Release, Hotfix, Devlog. Task steps: To do, In progress, In review, Done. Priorities: Low, Medium, High, Urgent. Management areas: Staff, Moderation, Events, Faction.
- Header tabs, exactly: Battles · Games · Factions · Community, plus a Play button.
- Upload limits: image types only (`image/png`, `image/jpeg`, `image/webp`, `image/gif`), 10 MB per original, resized to max 1920 px wide WebP, 12 images per release or task, 4 MB per request to `/api/media`.
- Every historical map feature carries a non-empty `source`. No source, no marker.
- Copy is sentence case, plain verbs, no ALL-CAPS labels, no "→" on buttons (spec anti-goals).

## Review Focus

1. **Hand-off across branches.** A nation commander handing a task to someone in a different nation or faction, or to a unit beside theirs, must be refused with a message, even if their role is higher. Pinned in Task 3 (`refuses sideways hand-off`).
2. **Signing off your own work.** The person who moved a task to In review, or the only eligible reviewer being that same person, must not be able to mark it Done; the task waits. Pinned in Task 3 (`blocks self sign-off`).
3. **Bad uploads.** A HEIC photo, a 30 MB PNG, a PDF renamed `.png`, or an upload when the bucket is full must each fail with a readable message, never a 500 or a half-saved record. Pinned in Task 1 (`rejects unsupported and oversized files`) and the route's error mapping.
4. **Drafts leaking.** A draft release must never appear on a public game page, the landing strip or an RSS-like list, even to signed-in players. Pinned in Task 2 (`public timeline excludes drafts`).
5. **Deleting a unit that holds tasks.** Open tasks held by a deleted unit must move to whoever gave them, not vanish or block the delete. Pinned in Task 5 (`reassigns tasks when a unit is deleted`).

---

### Task 0: Test runner

**Files:**
- Modify: `package.json` (devDependency `tsx`; script `"test": "node --import tsx --test \"tests/**/*.test.ts\""`)
- Create: `tests/smoke.test.ts`

- [ ] **Step 1:** `npm install -D tsx`.
- [ ] **Step 2:** Write `tests/smoke.test.ts` asserting `formatDeg(49.5, "lat")` from `lib/campaigns.ts` returns a string containing `N`. (Proves path aliases and TS resolve under `tsx`; `lib/campaigns.ts` has no `server-only` import.)
- [ ] **Step 3:** Run `npm test`. Expected: 1 passing test.

---

### Task 1: Image storage

**Files:**
- Modify: `neon.ts` (buckets: `media: { access: "public_read" }`, `uploads: { access: "private" }`)
- Create: `db/migrations/002_media.sql`, `lib/media/rules.ts`, `lib/media/store.ts`, `app/api/media/route.ts`, `app/media/[...key]/route.ts`, `app/media-private/[...key]/route.ts`, `components/image-drop.tsx`
- Test: `tests/media.test.ts`

**Interfaces:**
- Produces (pure, `lib/media/rules.ts`):
  - `ACCEPTED_TYPES: readonly string[]`, `MAX_ORIGINAL_BYTES = 10 * 1024 * 1024`, `MAX_UPLOAD_BYTES = 4 * 1024 * 1024`, `MAX_WIDTH = 1920`, `MAX_IMAGES = 12`
  - `checkOriginal(file: { type: string; size: number }): string | null` (error message or null)
  - `fitWithin(w: number, h: number, max?: number): { w: number; h: number }` (never upscales, rounds to integers)
  - `mediaKey(bucket: "media" | "uploads", sha256Hex: string): string` → `"<yyyy>/<mm>/<first 32 hex>.webp"`
- Produces (server, `lib/media/store.ts`): `putImage(bucket, bytes: Uint8Array, meta: { ownerId: number; width: number; height: number }): Promise<MediaRow>`, `publicUrl(key: string): string` (`/media/${key}`), `privateUrl(id: number): string` (`/media-private/${id}`), `deleteMedia(id: number): Promise<void>`
- `MediaRow = { id: number; bucket: "media" | "uploads"; key: string; width: number; height: number; bytes: number }`
- `<ImageDrop name="media_ids" bucket="media" | "uploads" max={12} initial={MediaRow[]} />` renders hidden inputs `name` with ids in order.

- [ ] **Step 1: Failing tests** in `tests/media.test.ts`:
  - `fitWithin(4000, 2000)` → `{ w: 1920, h: 960 }`; `fitWithin(800, 600)` → `{ w: 800, h: 600 }`.
  - `rejects unsupported and oversized files`: `checkOriginal({ type: "image/heic", size: 1000 })` returns a message mentioning "PNG, JPEG, WebP or GIF"; `checkOriginal({ type: "image/png", size: 30 * 1024 * 1024 })` returns a message mentioning "10 MB"; `checkOriginal({ type: "image/png", size: 2_000_000 })` → `null`.
  - `mediaKey("media", "ab".repeat(32))` matches `/^\d{4}\/\d{2}\/[0-9a-f]{32}\.webp$/`.
- [ ] **Step 2:** `npm test` → fails (module missing).
- [ ] **Step 3:** Implement `lib/media/rules.ts`.
- [ ] **Step 4:** `npm test` → passes.
- [ ] **Step 5:** Migration `002_media.sql`: table `media(id identity pk, bucket text check in ('media','uploads'), key text unique not null, owner_user_id int refs users on delete set null, width int, height int, bytes int, created_at timestamptz default now())`. Run `npm run db:migrate`.
- [ ] **Step 6:** `npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner`. In `store.ts`, one `S3Client({ forcePathStyle: true })` (credentials from the `AWS_*` env vars). `putImage` sends `PutObjectCommand` with `ContentType: "image/webp"`, `CacheControl: "public, max-age=31536000, immutable"`, then inserts the row. Before writing, it checks the WebP magic bytes (`RIFF....WEBP`) and size ≤ `MAX_UPLOAD_BYTES`.
- [ ] **Step 7:** Run `neon deploy` to create the buckets. If it opens a browser sign-in, ask the owner to finish it. Confirm with `neon config status` that both buckets exist.
- [ ] **Step 8:** `POST /api/media` (multipart: `file`, `bucket`): requires a signed-in user who may open the console (Task 6's `consoleAccess(me) !== "none"`; until Task 6 lands, `can(me, PERMISSIONS.DASHBOARD_ACCESS)`). Maps S3 errors: quota/`EntityTooLarge`/507 → 507 with `{ error: "Image storage is full. Ask an admin to free space." }`; anything else → 500 with a generic message. Returns `{ id, url, width, height }`.
- [ ] **Step 9:** `GET /media/[...key]` streams the object from the `media` bucket with `Cache-Control: public, max-age=31536000, immutable` and `Content-Type: image/webp`; 404 when missing. `GET /media-private/[id]` checks console access, then 302 to a 600-second presigned GET with `Cache-Control: private, no-store`.
- [ ] **Step 10:** `components/image-drop.tsx` (client): drop zone + file picker; for each file runs `checkOriginal`, `createImageBitmap`, draws to a canvas sized by `fitWithin`, `canvas.toBlob(cb, "image/webp", 0.82)`, posts to `/api/media`; shows per-file progress and errors; reorder by drag and by up/down buttons; enforces `max`.
- [ ] **Step 11: Verify in the browser:** temporarily mount `ImageDrop` on the Settings page, upload a large JPEG, confirm the returned image loads from `/media/...` and the response header shows the immutable cache; upload a `.heic` and see the message. Remove the temporary mount.
- [ ] **Step 12: Checkpoint** (`npm run typecheck`, `npm test`).

---

### Task 2: Games, labels and the version timeline data

**Files:**
- Create: `db/migrations/003_games.sql`, `lib/games/labels.ts`, `lib/games/versions.ts`, `lib/games/data.ts`, `lib/actions/games.ts`
- Modify: `lib/permissions.ts`, `lib/actions/content.ts` (remove `saveGame`, `deleteGame`, `saveNews`, `deleteNews`), `app/(site)/dashboard/games/*`
- Test: `tests/games.test.ts`

**Interfaces:**
- Produces (pure):
  - `GAME_STATUS = { announced: "Announced", in_development: "In development", early_access: "Early access", released: "Released", retired: "Retired" } as const`; `type GameStatus = keyof typeof GAME_STATUS`
  - `RELEASE_KIND = { release: "Release", hotfix: "Hotfix", devlog: "Devlog" } as const`; `type ReleaseKind`
  - `parseVersion(v: string): number[] | null` (accepts `0.9`, `v0.9`, `2.4.1`; rejects empty and letters)
  - `compareVersions(a: string, b: string): number`
  - `entrySlug(r: { kind: ReleaseKind; version: string | null; title: string }): string` → `v0-9` for release/hotfix, kebab title (max 60 chars) for devlog
  - `visibleTimeline<T extends { draft: boolean; published_at: Date | null }>(rows: T[]): T[]` (published, not draft, newest first)
- Produces (server, `lib/games/data.ts`, cached with tags `games` and `game:<id>`): `listGames(): Promise<Game[]>`, `gameBySlug(slug): Promise<Game | null>`, `timeline(gameId): Promise<ReleaseWithMedia[]>`, `entry(gameId, slug): Promise<ReleaseWithMedia | null>`, `latestRelease(gameId)`, `flagshipGame(): Promise<Game | null>` (first by position with status `released`, else `early_access`, with a `roblox_url`)
- `Game = { id; title; slug; description; roblox_url; status: GameStatus; banner: MediaRow | null; position }`
- `ReleaseWithMedia = { id; game_id; kind: ReleaseKind; version: string | null; title; slug; body; draft: boolean; published_at: Date | null; author: string | null; media: MediaRow[] }`
- New permissions: `PLANNER_USE: "planner.use"`, `RELEASES_PUBLISH: "releases.publish"`, `TASKS_MANAGE: "tasks.manage"` with labels "Use the Planner", "Publish releases and set game labels", "Create Staff, Moderation and Events tasks". `GAMES_MANAGE` stays (create and edit games).

- [ ] **Step 1: Failing tests:** `compareVersions("0.10", "0.9") > 0`; `compareVersions("v2.4", "2.4.0") === 0`; `parseVersion("beta")` → `null`; `entrySlug({ kind: "release", version: "0.9", title: "x" })` → `"v0-9"`; `entrySlug({ kind: "devlog", version: null, title: "Modelling the 88 mm Flak!" })` → `"modelling-the-88-mm-flak"`; `public timeline excludes drafts`: given a draft, an unpublished non-draft and two published rows, `visibleTimeline` returns only the two published ones, newest first.
- [ ] **Step 2:** `npm test` → fails. **Step 3:** implement `labels.ts`, `versions.ts`. **Step 4:** `npm test` → passes.
- [ ] **Step 5a:** Before the first migration that drops anything, create a Neon backup branch from production: `neon branch create --name backup-pre-overhaul` (no checkout; `.env` keeps pointing at production). Confirm it in `neon branch list`.
- [ ] **Step 5:** Migration `003_games.sql`: `games` gets `status text not null default 'in_development' check (...)` and `banner_media_id int refs media on delete set null`; create `game_releases(id, game_id refs games cascade, kind check, version text, title, slug, body, draft bool default true, published_at timestamptz, author_user_id refs users set null, created_at, unique (game_id, slug))` and `release_media(release_id refs game_releases cascade, media_id refs media cascade, position int, primary key (release_id, media_id))`; copy every `game_news` row into `game_releases` as kind `devlog`, `draft = false`, `published_at = game_news.published_at`, slug = kebab(title) || '-' || id; drop `game_news`. Run the migration.
- [ ] **Step 6:** `lib/games/data.ts` with `unstable_cache` per function and the tags above; `timeline` applies `visibleTimeline` in SQL (`WHERE draft = false AND published_at IS NOT NULL`).
- [ ] **Step 7:** `lib/actions/games.ts`: `saveGame` (title, slug, description, roblox_url, status, banner media id; `GAMES_MANAGE`; changing `status` also needs `RELEASES_PUBLISH`), `deleteGame`. Each calls `revalidateTag("games", "max")` and `revalidateTag(\`game:${id}\`, "max")`. Update the dashboard games pages to use them, with the status select and an `ImageDrop` for the banner (`bucket="media"`, `max={1}`).
- [ ] **Step 8:** Every other reader of `game_news` (`app/(site)/games/page.tsx`, `app/(site)/games/[slug]/page.tsx`, `app/(site)/page.tsx`) switches to `listGames` / `timeline` / `latestRelease` with the smallest change that keeps it working (plain list of entries); the redesign is Task 7. `grep -rn game_news app components lib` must be empty and `npm run build` must pass.
- [ ] **Step 9: Checkpoint.**

---

### Task 3: Task model, rules and Planner boards

**Files:**
- Create: `db/migrations/004_tasks.sql`, `lib/tasks/rules.ts`, `lib/tasks/status.ts`, `lib/tasks/org.ts`, `lib/tasks/queries.ts`, `lib/actions/tasks.ts`, `components/task-board.tsx`, `components/task-card.tsx`, `app/(site)/dashboard/planner/page.tsx`, `app/(site)/dashboard/planner/[game]/page.tsx`, `app/(site)/dashboard/tasks/[id]/page.tsx`
- Test: `tests/task-rules.test.ts`, `tests/task-status.test.ts`

**Interfaces:**
- Produces (pure, `lib/tasks/status.ts`):
  - `TASK_STATUS = { todo: "To do", in_progress: "In progress", in_review: "In review", done: "Done" } as const`; `PRIORITY = { low: "Low", medium: "Medium", high: "High", urgent: "Urgent" } as const`; `AREA = { dev: "Development", staff: "Staff", moderation: "Moderation", events: "Events", faction: "Faction" } as const`
  - `allowedMoves(status): TaskStatus[]` — todo→[in_progress]; in_progress→[todo, in_review]; in_review→[in_progress, done]; done→[in_progress]
  - `rollup(children: { status: TaskStatus }[]): { done: number; total: number }`
  - `canClose(childStatuses: TaskStatus[]): boolean` (true when there are none or all are done)
- Produces (pure, `lib/tasks/rules.ts`):
  - `type OrgSnapshot = { units: { id: number; parentId: number | null }[]; members: { userId: number; unitId: number; rankOrder: number | null }[]; command: { userId: number; unitId: number }[] }`
  - `type Assignee = { kind: "user"; id: number } | { kind: "unit"; id: number }`
  - `beneath(snap, unitId): Set<number>` (strict descendants)
  - `factionOf(snap, unitId): number` (root ancestor)
  - `holds(snap, userId, a: Assignee): boolean` (is the user, or is command staff of the unit)
  - `canHandFaction(snap, actorId: number, holder: Assignee, target: Assignee): boolean` — implements the spec's three routes (unit beneath the actor's command units or beneath the holding unit; anyone in or beneath a unit the actor commands; anyone of lower `rankOrder` in the same faction and in the actor's own unit or beneath it). The actor must `holds` the task. Never the actor themself.
  - `canHandStaff(actorRank: number, targetRank: number): boolean` (`targetRank < actorRank`)
  - `canSignOff(ctx: { system: "planner" | "management"; area: Area; reviewRequestedBy: number | null; createdBy: number; actorId: number; actorHasPlanner: boolean; actorRank: number; creatorRank: number; snap: OrgSnapshot }): boolean` — never when `actorId === reviewRequestedBy`; planner: `actorHasPlanner`; management staff areas: `actorId === createdBy || actorRank > creatorRank`; faction: `actorId === createdBy` or `canHandFaction(snap, actorId, {kind:"user", id: actorId}, {kind:"user", id: createdBy})` treated as "outranks the giver".
- Produces (server): `loadOrgSnapshot(): Promise<OrgSnapshot>` (cached per request with React `cache`), `taskById(id)`, `boardFor(gameId)`, `myWork(me)` (assigned to me or my command units; waiting for my sign-off; orders I gave with `rollup`), `tasksVisibleTo(me, filters)`.
- Actions: `createTask(fd)`, `moveTask(id, to)` (checks `allowedMoves`; moving to `in_review` records `review_requested_by`; to `done` checks `canSignOff` and `canClose`), `handTask(id, target)`, `splitTask(id, targets: Assignee[], titles: string[])`, `commentTask(id, body)`; every change inserts a `task_events` row and an `audit_log` row.

- [ ] **Step 1: Failing tests** (`tests/task-rules.test.ts`, fixture: faction A (1) → nation A1 (2) → division A1a (3); faction B (4) → nation B1 (5); ranks in faction A: Private 1, Sergeant 2, Captain 3, General 4):
  - `refuses sideways hand-off`: commander of 2 holding a task cannot hand it to unit 5, nor to a member of 5, nor to unit 4.
  - command route: commander of 2 can hand to unit 3 and to any member of 3 regardless of rank.
  - rank route: a Captain member of 2 (not command staff) can hand to a Sergeant in 2 and in 3, but not to a General in 3, nor to a Sergeant in 5.
  - cannot hand up: member of 3 cannot hand to unit 2.
  - `canHandStaff(50, 49) === true`, `canHandStaff(50, 50) === false`.
  - `blocks self sign-off`: `canSignOff` is false when `actorId === reviewRequestedBy`, even for the owner rank and the giver.
- [ ] **Step 2:** `tests/task-status.test.ts`: `allowedMoves("todo")` deep-equals `["in_progress"]`; `rollup` of [done, todo, done] → `{ done: 2, total: 3 }`; `canClose(["done","todo"]) === false`; `canClose([]) === true`.
- [ ] **Step 3:** `npm test` → fails. **Step 4:** implement `status.ts`, `rules.ts`. **Step 5:** `npm test` → passes.
- [ ] **Step 6:** Migration `004_tasks.sql`: `faction_ranks(id, faction_unit_id refs org_units cascade, name, rank_order int, unique (faction_unit_id, rank_order), unique (faction_unit_id, name))`; `member_org_units` add `rank_id refs faction_ranks on delete set null` (keep `rank_title` for now; Task 5 drops it after moving its readers); `tasks` as in spec §4 with checks: `status in (...)`, `priority in (...)`, `(assignee_user_id IS NULL) <> (assignee_unit_id IS NULL)`, `(system = 'planner') = (area = 'dev')`, `system <> 'planner' OR game_id IS NOT NULL`, `release_id refs game_releases on delete set null`, `review_requested_by`, `signed_off_by`, `assignee_unit_id refs org_units on delete restrict`; indexes on `(system, game_id, status)`, `(assignee_user_id)`, `(assignee_unit_id)`, `(parent_id)`; `task_comments(id, task_id cascade, author, body, created_at)`; `task_events(id, task_id cascade, actor_user_id, kind check in ('created','status','handed','split','comment'), detail jsonb, created_at)`; `task_media(task_id cascade, media_id cascade, position, pk)`. Run it.
- [ ] **Step 7:** Implement `org.ts`, `queries.ts`, `lib/actions/tasks.ts`.
- [ ] **Step 8:** `task-board.tsx` (client): four columns from `TASK_STATUS`; drag between columns using HTML drag events, only to `allowedMoves`; each card also has a status `<select>` limited to `allowedMoves` for keyboard users; optimistic move with rollback and the action's error shown. Planner index lists games; `/dashboard/planner/[game]` shows the board plus "Draft release (N done)" when N > 0 and the viewer has `RELEASES_PUBLISH`.
- [ ] **Step 9:** Task detail page: title, Markdown body, assignee, priority, due date, `ImageDrop bucket="uploads"`, status controls, comments, history from `task_events`, sub-tasks with `rollup` bar.
- [ ] **Step 10: Verify in the browser:** create a planner task, drag it through all four columns as one user, confirm Done is refused for the same user, sign it off as a second user (use `scripts/make-owner.mjs` patterns to create a test user locally).
- [ ] **Step 11: Checkpoint.**

---

### Task 4: Releaser

**Files:**
- Create: `lib/tasks/notes.ts`, `lib/actions/releases.ts`, `app/(site)/dashboard/releases/page.tsx`, `app/(site)/dashboard/releases/[id]/page.tsx`
- Test: `tests/notes.test.ts`

**Interfaces:**
- Consumes: Task 2 (`entrySlug`, `parseVersion`, tags), Task 1 (`ImageDrop`), Task 3's `tasks` table and `TASK_STATUS`.
- Produces: `draftNotes(tasks: { title: string; area: string }[]): string` → Markdown with a `## Changes` heading and one `- title` bullet per task, in input order; empty input → `""`.
- Actions: `draftRelease(gameId)` (creates a draft `release` with `draftNotes` of Done planner tasks for that game whose `release_id IS NULL`; returns its id), `saveRelease(fd)` (kind, version, title, body, media ids ≤ 12; version required unless devlog and must `parseVersion`; duplicate slug → `fail("Version 0.9 already exists for this game.")`), `publishRelease(id)` (`RELEASES_PUBLISH`; sets `draft=false`, `published_at=now()`, sets `release_id` on the tasks drafted into it; revalidates `game:<id>`), `deleteRelease(id)` (drafts only).

- [ ] **Step 1: Failing test:** `draftNotes([{ title: "Matilda II tracks", area: "dev" }, { title: "Tobruk spawn fix", area: "dev" }])` equals `"## Changes\n\n- Matilda II tracks\n- Tobruk spawn fix\n"`; `draftNotes([]) === ""`.
- [ ] **Step 2–4:** fail, implement, pass.
- [ ] **Step 5:** Implement the actions and pages: the list groups drafts and published by game; the editor has kind, version, title, Markdown body with preview (existing `components/markdown.tsx`), `ImageDrop bucket="media"`, and Publish.
- [ ] **Step 6: Verify in the browser:** create two Done planner tasks, Draft release, see both as bullets, publish, open `/games/<slug>` (after Task 7), or query `game_releases` and confirm `draft=false` and tasks carry `release_id`.
- [ ] **Step 7: Checkpoint.**

---

### Task 5: Management Tasks and rank ladders

**Files:**
- Create: `app/(site)/dashboard/tasks/page.tsx`, `app/(site)/dashboard/tasks/new/page.tsx`, `components/assignee-picker.tsx`, `lib/actions/ranks.ts`
- Modify: `app/(site)/dashboard/factions/[id]/page.tsx` (rank ladder editor; member rank select), `lib/actions/org.ts` (unit delete reassigns tasks), `app/(site)/factions/[slug]/page.tsx` and `app/(site)/profile/[id]/page.tsx` (show rank name)
- Test: `tests/task-rules.test.ts` (extend)

**Interfaces:**
- Consumes: Task 3 rules and actions.
- Produces: `allowedTargets(snap, actorId, holder: Assignee, people: { id: number; name: string }[]): { units: number[]; users: number[] }` (pure, in `rules.ts`, built on `canHandFaction`), used by `<AssigneePicker>` for faction tasks; staff areas use `canHandStaff` against each person's role rank.
- Actions: `saveRank(factionId, name, order)`, `deleteRank(id)`, `moveRank(id, dir)`, `setMemberRank(userId, unitId, rankId)` (all `ORG_MANAGE` scoped to the faction, using `lib/access.ts` unit scoping).

- [ ] **Step 1: Failing test:** `allowedTargets` for the commander of unit 2 in the Task 3 fixture returns units `[3]` and exactly the users in units 2 and 3 minus the actor.
- [ ] **Step 2–4:** fail, implement, pass.
- [ ] **Step 5:** Tasks list page with filters (area, assigned to me / my units / I gave / all I can see) and the "New task" form: area select (Staff/Moderation/Events need `TASKS_MANAGE`; Faction needs command staff somewhere), assignee picker limited to `allowedTargets` / `canHandStaff`, priority, due date, images. Detail page actions "Hand down" and "Split" use the same picker.
- [ ] **Step 6:** `reassigns tasks when a unit is deleted`: in the unit-delete action, inside the same transaction, update open tasks with `assignee_unit_id = <id>` (and its descendants) to `assignee_user_id = created_by, assignee_unit_id = NULL` and log a `handed` event with `detail: { reason: "unit deleted" }`. Verify by deleting a test unit holding a task.
- [ ] **Step 7a:** Migration `006_drop_rank_title.sql` drops `member_org_units.rank_title`; first switch every reader (`app/(site)/dashboard/factions/[id]/page.tsx`, `app/(site)/factions/[slug]/page.tsx`, `app/(site)/profile/[id]/page.tsx`, `lib/actions/applications.ts`, `lib/actions/org.ts`) to the rank name via `rank_id`. `grep -rn rank_title app components lib` must be empty.
- [ ] **Step 7:** Rank ladder editor on the faction page (ordered list, add, rename, reorder, delete with "members keep no rank" warning); member rows get a rank select.
- [ ] **Step 8: Verify in the browser:** build faction → nation → division with three test users, give a task to the nation, hand it to the division, split it into two, complete both, see the parent's rollup reach 2 of 2 and close it as the giver.
- [ ] **Step 9: Checkpoint.**

---

### Task 6: Staff console and removals

**Files:**
- Modify: `lib/dashboard.ts`, `components/dash-nav.tsx`, `app/(site)/dashboard/layout.tsx`, `app/(site)/dashboard/page.tsx`, `app/(site)/dashboard/settings/page.tsx`, `components/settings-client.tsx`, `lib/permissions.ts`, `lib/data.ts`, `lib/actions/content.ts`, `lib/actions/search.ts`, `components/command-palette.tsx`, `next.config.ts` (redirects)
- Create: `db/migrations/007_pages_to_settings.sql`, `app/(site)/rules/page.tsx`, `app/(site)/privacy/page.tsx`, `app/(site)/terms/page.tsx`
- Delete: `app/(site)/p/`, `app/(site)/t/`, `app/(site)/dashboard/pages/`, `app/(site)/dashboard/tabs/`, `components/block-editor.tsx`, `components/blocks.tsx`, `lib/blocks.ts`, `components/page-meta.tsx` (if only used by pages)

**Interfaces:**
- Produces: `consoleAccess(me: CurrentUser): Promise<"full" | "tasks" | "none">` — full with `DASHBOARD_ACCESS` or owner; tasks when the user is command staff of any unit or holds an open task; else none. `dashboardSections(me)` returns the spec §2 groups: "" (My work), Planner (Boards, Releases), Management (Tasks, Applications), Community (Factions, Members, Medals, Forums, Announcements), Admin (Games, Roles, Audit log, Settings); "tasks" access gets only My work and Tasks.
- Settings keys `page_rules`, `page_privacy`, `page_terms` (Markdown).

- [ ] **Step 1:** Migration `007_pages_to_settings.sql`: insert into `site_settings` `('page_' || p.slug, string_agg(b.content->>'markdown', E'\n\n' ORDER BY b.position))` for slugs `rules`, `privacy`, `terms` and blocks of type `text`; then drop `tabs`, `page_blocks`, `pages`. Run it; confirm the three settings rows are non-empty.
- [ ] **Step 2:** Remove `TABS_MANAGE` and `PAGES_MANAGE` from `lib/permissions.ts` (existing role JSON keeps working because `parsePermissions` drops unknown keys). Remove tab and page code from `lib/data.ts`, actions, search and the palette. Add redirects `/t/factions` → `/factions`, `/t/forums` → `/forum`, `/t/announcements` → `/announcements`, `/p/:slug` → `/:slug`.
- [ ] **Step 2b:** Remove the `Blocks`/`readBlocks` use from `app/(site)/page.tsx` (drop that section; Task 7 rebuilds the page).
- [ ] **Step 3:** `/rules`, `/privacy`, `/terms` render the setting with `components/markdown.tsx`; Settings gets three Markdown fields.
- [ ] **Step 4:** Rewrite `dashboardSections` and the layout gate with `consoleAccess`; "none" redirects to `/` with `?denied=1`.
- [ ] **Step 5:** My work page: four panels from `myWork(me)` (assigned to you and your units, waiting for your sign-off, orders you gave with rollup bars, games with label and latest version). Empty panels say what to do ("Nothing assigned. Tasks you're given show up here.").
- [ ] **Step 6: Verify:** `npm run build` passes with no references to removed modules (`grep -r "lib/blocks\|tabHref\|TABS_MANAGE" app components lib` is empty); a tasks-only test user sees only My work and Tasks.
- [ ] **Step 7: Checkpoint.**

---

### Task 6b: Roblox API keys and player profiles

**Files:**
- Create: `db/migrations/008_game_api.sql`, `lib/apikeys/rules.ts`, `lib/apikeys/auth.ts`, `lib/profiles/rules.ts`, `lib/profiles/store.ts`, `lib/actions/apikeys.ts`, `lib/actions/profiles.ts`, `app/(site)/dashboard/api-keys/page.tsx`, `app/(site)/dashboard/profiles/page.tsx`, `app/(site)/dashboard/profiles/[gameId]/[robloxUserId]/page.tsx`, `app/api/game/profiles/[robloxUserId]/route.ts`, `app/api/game/profiles/batch/route.ts`, `app/api/game/heartbeat/route.ts`, `lib/games/players.ts`, `docs/roblox-api.md`
- Modify: `app/api/game/stats/route.ts` (wrapper over batch), `lib/permissions.ts`, `scripts/permissions.mjs`, `lib/dashboard.ts` (Admin → API keys; Community → Player profiles), `app/(site)/profile/[id]/page.tsx` (game profiles section)
- Test: `tests/apikeys.test.ts`, `tests/profiles.test.ts`

**Interfaces:**
- Pure `lib/apikeys/rules.ts`: `newKeySecret(): string` (`hcs_` + 40 base62 chars via `crypto.getRandomValues`), `hashKey(secret): string` (sha256 hex), `keyPrefix(secret): string` (8 chars after `hcs_`), `allow(window: { start: number; count: number } | undefined, now: number, limit = 120, windowMs = 60_000): { ok: boolean; window: { start: number; count: number }; retryAfterSec: number }`.
- Server `lib/apikeys/auth.ts`: `authenticateGame(req: NextRequest): Promise<{ keyId: number | null; gameId: number } | Response>` — matches `hashKey(x-api-key)` against non-revoked keys; applies `allow` per key (in-memory per instance is acceptable); updates `last_used_at` at most once a minute; while `GAME_API_KEY` is set, it also accepts that key for the flagship game (`keyId: null`); returns ready 401/429 (`Retry-After`) Responses.
- Pure `lib/profiles/rules.ts`: `type GameProfile = { level: number; xp: number; stats: Record<string, number>; unlocks: string[]; loadout: Record<string, string>; extra: Record<string, unknown> }`; `DEFAULT_PROFILE: GameProfile` (level 1, xp 0, empty rest); `MAX_PROFILE_BYTES = 65_536`; `parseProfile(input: unknown): { ok: true; profile: GameProfile } | { ok: false; error: string }` (zod; stat keys `^[a-z0-9_]{1,32}$`, ≤ 100 stats, ≤ 1000 unlocks, byte size of JSON ≤ cap); `applyDelta(p: GameProfile, d: { xp?: number; stats?: Record<string, number> }): GameProfile` (adds, never below 0); `levelFor(xp: number): number` (level = floor(sqrt(xp / 100)) + 1).
- Server `lib/profiles/store.ts`: `getProfile(gameId, robloxUserId): Promise<{ version: number; profile: GameProfile }>` (default at version 0 when absent); `saveProfile(gameId, robloxUserId, expectedVersion: number, profile: GameProfile, actor: { keyId: number | null } | { userId: number }): Promise<{ ok: true; version: number } | { ok: false; current: { version: number; profile: GameProfile } }>` (single `UPDATE … WHERE version = $expected` or `INSERT … ON CONFLICT DO NOTHING` for version 0); `applyBatch(gameId, entries: { robloxUserId: string; xp?: number; stats?: Record<string, number> }[]): Promise<void>` (one transaction, `SELECT … FOR UPDATE`, `applyDelta`, recompute `level` with `levelFor`, version + 1); `memberFor(robloxUserId): Promise<{ displayName; faction; unit; rank; roles } | null>`.
- Tables: `api_keys(id, game_id refs games cascade, name, prefix, key_hash unique, created_by refs users set null, created_at, last_used_at, revoked_at)`; `game_profiles(game_id refs games cascade, roblox_user_id text, profile jsonb, version int, updated_at, primary key (game_id, roblox_user_id))`; `game_heartbeats(game_id, server_id, players, seen_at, pk (game_id, server_id))`; `game_player_peaks(game_id, day date, peak int, pk (game_id, day))`.
- Permissions: `APIKEYS_MANAGE: "apikeys.manage"` ("Create and revoke Roblox API keys"), `PROFILES_MANAGE: "profiles.manage"` ("View and correct players' game profiles").
- `playerCount(gameId): Promise<{ live: number; weekPeak: number }>` (live = sum of `players` for servers seen in the last 10 minutes; weekPeak = max `peak` over the last 7 days).

- [ ] **Step 1: Failing tests** (`tests/apikeys.test.ts`): `newKeySecret()` matches `/^hcs_[0-9A-Za-z]{40}$/` and two calls differ; `hashKey("hcs_x")` is 64 hex chars and stable; `allow` permits 120 calls in a window, refuses the 121st with `retryAfterSec` in 1..60, and resets after 60 s.
- [ ] **Step 2: Failing tests** (`tests/profiles.test.ts`): `parseProfile` accepts `DEFAULT_PROFILE`; rejects a stat key `"Kills!"`, 101 stats, and a 70 KB `extra` with a message naming the limit; `applyDelta({…xp 50, stats {kills:2}}, {xp: 70, stats: {kills: 3, deaths: 1}})` → xp 120, kills 5, deaths 1; a negative delta never takes a stat below 0; `levelFor(0) === 1`, `levelFor(100) === 2`, `levelFor(399) === 2`, `levelFor(400) === 3`.
- [ ] **Step 3–5:** run (fail), implement both pure modules, run (pass).
- [ ] **Step 6:** Migration `008_game_api.sql`; run it.
- [ ] **Step 7:** API routes, all behind `authenticateGame`, each scoped to the key's `gameId`; `robloxUserId` must match `^\d{1,20}$`:
  - `GET /api/game/profiles/[robloxUserId]` → `{ version, profile, member }`.
  - `PUT /api/game/profiles/[robloxUserId]` body `{ version, profile }` → 200 `{ version }` or 409 `{ error: "Profile changed since you loaded it.", current }`; 400 with `parseProfile`'s message.
  - `POST /api/game/profiles/batch` body `{ entries: [...] }` (1–50 entries) → `{ ok: true, updated }`.
  - `POST /api/game/heartbeat` body `{ serverId (1–64 chars), players (0–700) }` → upserts heartbeat and today's peak.
  - `POST /api/game/stats` keeps its current body and maps it onto one batch entry (`stats` kills/deaths/assists/wins/losses/playtime_minutes) so existing game scripts keep working; it also keeps updating `member_stats` for linked players.
- [ ] **Step 8:** Dashboard: API keys page (create for a game + name → secret shown once in a copy box with "This is the only time this key is shown"; list with prefix, game, creator, last used, Revoke; audit create/revoke; never log the secret). Player profiles page: pick a game, search by Roblox user id or linked member name, view the profile, edit it as JSON with validation via `parseProfile` and a version check (`saveProfile` with `{ userId }`), audit every edit.
- [ ] **Step 9:** Member profile page shows, for each game where the linked Roblox account has a profile: level, xp, the stats as a small table, unlock count. Nothing shows when the Roblox account isn't linked.
- [ ] **Step 10: Verify with `curl`:** create a key in the dashboard; GET a new player → version 0 default; PUT version 0 → version 1; PUT version 0 again → 409 with current; batch two players → xp/levels updated; heartbeat → `playerCount` reflects it; revoked key → 401; 121st call in a minute → 429. Delete the test rows afterwards.
- [ ] **Step 11:** `docs/roblox-api.md`: endpoints, headers, bodies, responses, limits; and a complete `HcsProfiles` Luau ModuleScript: `HcsProfiles.load(player)` (GET with 5 s timeout via `HttpService:RequestAsync`, falls back to the game's own DataStore copy, marks the session "offline" if so), `HcsProfiles.save(player)` (PUT with version; on 409 merge by taking the max of each stat and the union of unlocks, retry once; always also writes the DataStore copy), `HcsProfiles.reportMatch(results)` (one batch call), and a heartbeat loop every 120 s. The key is read from a server-only place (e.g. a `Secret`/`HttpService:GetSecret` or a ServerStorage value), never a client-visible script, and the doc says so.
- [ ] **Step 12: Checkpoint.**

---

### Task 7: Public site: header, landing, games pages, restyle

**Files:**
- Modify: `components/site-header.tsx`, `components/header-client.tsx`, `components/site-footer.tsx`, `app/(site)/page.tsx`, `components/campaign-map.tsx`, `app/(site)/games/page.tsx`, `app/(site)/games/[slug]/page.tsx`, `app/globals.css`, `app/(site)/announcements/page.tsx`, `app/(site)/forum/page.tsx`, `app/(site)/players/page.tsx`, `app/(site)/factions/page.tsx`
- Create: `app/(site)/games/[slug]/[entry]/page.tsx`, `app/(site)/community/page.tsx`, `components/combat-log.tsx`, `components/lightbox.tsx`, `lib/landing/headline.ts`
- Test: `tests/headline.test.ts`

**Interfaces:**
- Consumes: `flagshipGame`, `listGames`, `latestRelease`, `timeline`, `entry` (Task 2); the engine's `onReport(r: Report)` (`components/theatre.ts:201`, `Report = { time: string; text: string; side: Side | null }`).
- Produces: `headline(reports: Report[], campaign: Campaign): string` (pure) — returns the campaign's `opening` until there are reports, then a short sentence built from the latest objective-related report; never longer than 60 characters.

- [ ] **Step 1: Failing test:** `headline([], NORMANDY)` equals `NORMANDY.opening` truncated to 60 chars at a word boundary; with a report whose text contains a town name from `campaign.towns`, the result contains that town name; result length ≤ 60 for every report text in a fixture of 20 long strings.
- [ ] **Step 2–4:** fail, implement, pass.
- [ ] **Step 5:** Header: fixed tabs Battles (`/battles`), Games (`/games`), Factions (`/factions`), Community (`/community`), and Play (flagship's `roblox_url`, hidden when there is none). Signed-out visitors also see "Sign in with Discord". Footer links Rules, Privacy, Terms.
- [ ] **Step 6:** Landing (War room, spec §1 sketch): full-bleed `CampaignMap` with the "Live · <campaign> <year>" tag, `headline`, "Watch the battle" (scrolls/expands to full screen) and "All battles"; a campaign switcher; `<CombatLog>` overlay top right (last 6 reports, newest at the bottom, `aria-live="polite"`, collapsible on small screens); games strip of non-retired games with label, title, latest version and relative date, plus "Sign in with Discord" when signed out; below the fold: latest releases across games, then announcements. Remove the old hero stats, small-screen faction list and blocks.
- [ ] **Step 7:** Games index: rows with banner, label, title, latest version. Game page: banner with label, title, era line, version, Play button; timeline (spec §1 sketch) from `timeline()`, kind tags, inline screenshots via `next/image` with `width`/`height` from `MediaRow`, `<Lightbox>`; empty state "No updates yet." Entry page: full notes, screenshots, previous/next entry.
- [ ] **Step 8:** Community page links Announcements, Forums, Players with the latest few of each. Restyle `/battles` and the battle reviews, factions, announcements, forum and players to the War room palette (dark map tones, signal amber for actions, Allied blue / Axis red only for sides); keep light/dark themes working.
- [ ] **Step 9: Verify in the browser** at 1440, 1024 and 375 px wide: no overlapping text, combat log readable, games strip wraps, keyboard focus visible on every control, both themes.
- [ ] **Step 10: Checkpoint.**

---

### Task 8: Historical map features

**Files:**
- Create: `lib/history/types.ts`, `lib/history/normandy.ts`, `lib/history/alamein.ts`, `lib/history/kursk.ts`, `lib/history/ardennes.ts`, `lib/history/iwojima.ts`, `lib/history/index.ts`
- Modify: `lib/campaigns.ts` (rename `hq` → `factionPins`; `supply` depots become feature ids), `components/campaign-map.tsx`, `components/theatre.ts` (truck depots from features; `[data-target]` pins unchanged), `app/(site)/page.tsx`, `lib/geo.ts` + `app/(site)/battles/[id]/page.tsx` (features on the five linked reviews), `app/globals.css`
- Test: `tests/history.test.ts`

**Interfaces:**
- Produces:
  - `type FeatureKind = "army_hq" | "corps_hq" | "division_hq" | "command_post" | "airfield" | "port" | "supply_dump" | "camp" | "field_hospital" | "town" | "strongpoint" | "landmark"`
  - `type MapFeature = { id: string; kind: FeatureKind; side: Side | null; name: string; unit?: string; at: LonLat; from?: string; to?: string; footprints?: LonLat[][]; source: string }` (`from`/`to` are ISO dates, inclusive; absent = whole campaign)
  - `featuresFor(id: CampaignId): MapFeature[]`
  - `activeAt(features: MapFeature[], isoDate: string): MapFeature[]`
  - `campaignDate(c: Campaign, minutes = 0): string` (ISO date of the campaign clock)

- [ ] **Step 1: Failing tests** in `tests/history.test.ts`, run over every campaign in `CAMPAIGNS`:
  - every feature has a `source` of at least 10 characters;
  - every `at` lies inside the campaign `bbox`;
  - `from <= to` where both exist; features sharing a `unit` and `kind` never overlap in dates;
  - each campaign has at least one HQ-kind feature (`army_hq`, `corps_hq`, `division_hq`, `command_post`) for side 0 and for side 1, at least one `supply_dump` per side that has `supply`, and at least three `town` features;
  - `activeAt` returns, for a unit that moved, only the entry covering the date.
- [ ] **Step 2:** `npm test` → fails.
- [ ] **Step 3: Research and data, one campaign file at a time.** For each campaign, cover the spec §6 minimum inside its `bbox`: army and corps HQs of both sides on the map, division HQs of the divisions in `armour`/`infantry`, main airfields, ports or anchorages, supply dumps, and the strongpoints and landmarks the battle turned on. Use the campaign's date span for `from`/`to`. Building `footprints` only from period maps or aerial photos named in `source`; otherwise none. Starting points to verify, not to copy blindly:
  - Normandy: 352. Infanterie-Division HQ (Littry area), 716. ID HQ (Caen), WN-62 and WN-60, Pointe du Hoc casemates, Longues-sur-Mer battery, US V Corps CP ashore, Mulberry A at Saint-Laurent.
  - El Alamein: Montgomery's Tactical HQ (on the coast road west of Burg el Arab), Panzerarmee Afrika HQ and Rommel's command post, Tel el Eisa, Kidney Ridge, Alamein station, the Daba airfields, the Alexandria–Alamein supply railheads.
  - Kursk: Voronezh Front and Central Front HQs, II. SS-Panzerkorps and XLVIII. Panzerkorps HQs, Prokhorovka station and Hill 252.2, Ponyri station, Oboyan.
  - Ardennes: VIII Corps HQ at Bastogne (Heintz barracks), 101st Airborne CP, 5. Panzerarmee and 6. Panzerarmee HQs, Baugnez crossroads, Saint-Vith, the Stavelot fuel dumps.
  - Iwo Jima: Kuribayashi's command cave (north), Mount Suribachi, airfields No. 1–3, V Amphibious Corps CP, the beach dumps.
- [ ] **Step 4:** `npm test` → passes for all five campaigns.
- [ ] **Step 5:** Rename `hq` to `factionPins` in `lib/campaigns.ts`, `app/(site)/page.tsx` and every reader (`grep -rn "\.hq\b"`); supply `depot` becomes `depotFeature: string` referencing a `supply_dump` id, resolved by the engine through `featuresFor`.
- [ ] **Step 6:** `campaign-map.tsx` draws a features layer under units: small symbols per kind (flag for HQs, roundel for airfields, anchor for ports, crate stack for dumps, tent for camps, cross for hospitals), side-coloured, town footprints as filled polygons; hover/focus tooltip shows name, unit, dates and source. Labels follow the existing declutter so nothing overlaps. Landing uses `activeAt(features, campaignDate(c, minutes))`.
- [ ] **Step 7:** Review maps for normandy, el-alamein, kursk, ardennes and iwo-jima draw the HQ-kind features active at each phase's date.
- [ ] **Step 8: Verify in the browser:** each campaign at 1440 px: no overlapping labels, trucks leave the real dumps, tooltips show sources; Normandy review phase 3 shows the HQ positions for that date.
- [ ] **Step 9: Checkpoint.**

---

### Task 9: Speed pass

**Files:**
- Create: `scripts/perf-probe.js`, `docs/perf.md`
- Modify: `app/(site)/page.tsx`, `components/campaign-map.tsx`, `components/motion.tsx`, `components/theatre.ts`, `lib/refresh.ts` and its callers, `lib/data.ts`

**Interfaces:**
- Produces: `scripts/perf-probe.js` — a snippet run in the browser pane that reports `{ lcpMs, jsKB, longTasks, p95FrameMs, droppedFramePct }` over 10 s using `PerformanceObserver` (`largest-contentful-paint`, `longtask`, `resource`) and a `requestAnimationFrame` loop.

- [ ] **Step 1: Baseline.** `npm run build && npm start`; in the browser pane with CPU throttling unavailable, run the probe on `/`, `/battles` and `/games` three times each; record medians in `docs/perf.md`.
- [ ] **Step 2:** Load the theatre engine with a dynamic `import()` after first paint (`requestIdleCallback`, falling back to `setTimeout(…, 200)`); show the static map immediately.
- [ ] **Step 3:** Pause the engine when the map is off screen (`IntersectionObserver`) or the tab is hidden (`visibilitychange`); resume where it stopped.
- [ ] **Step 4:** Profile one minute of the Normandy battle in the browser pane's Performance data (`longTasks` and frame times from the probe; add `performance.mark` around `updateMovers`, unit steps and fx); fix the top three costs (typical: per-frame `getBoundingClientRect`/layout reads, creating DOM nodes per shell instead of pooling, unbounded fx elements). Re-run the probe after each fix and keep only fixes that move the numbers.
- [ ] **Step 5:** Replace `refreshAll()` (`revalidatePath("/", "layout")`) with tag revalidation in each action (`games`, `game:<id>`, `settings`, `units`, `announcements`); wrap `getSettings`, `getUnits`, announcements and battle data reads in `unstable_cache` with those tags.
- [ ] **Step 6:** Re-run the probe; record after-numbers in `docs/perf.md`. Target: LCP under 2500 ms on `/`, p95 frame time under 20 ms while the battle runs, no long task over 200 ms after load.
- [ ] **Step 7: Checkpoint.**

---

### Task 10: Vercel deployment

**Files:**
- Create: `vercel.json` (`{ "regions": ["fra1"] }`, next to Neon's `eu-central-1`)
- Modify: `README.md` (deploy section), `.env.example` (add `AWS_*` names, `GAME_API_KEY`, no values)

- [ ] **Step 1:** Ask the owner to rotate the Neon password in the Neon console and to confirm Vercel's Hobby terms fit (non-commercial) or choose Pro.
- [ ] **Step 2:** `npx vercel link` — if it opens a browser sign-in, ask the owner to finish it.
- [ ] **Step 3:** The owner adds the environment variables in the Vercel dashboard (Production): `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `SESSION_SECRET`, `BASE_URL` (the Vercel domain), Discord/Google/Roblox client ids and secrets, `GAME_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, webhook URLs. List the names only; never handle the values.
- [ ] **Step 4:** Run `npm run db:migrate` against the production branch.
- [ ] **Step 5:** The owner updates OAuth redirect URLs at Discord, Google and Roblox to `https://<domain>/auth/<provider>/callback`.
- [ ] **Step 6:** `npx vercel deploy --prod`; on the deployed site: sign in with Discord, upload a screenshot to a release, publish it, open the game page, run the perf probe on `/`.
- [ ] **Step 7: Checkpoint**, then report the live URL and the perf numbers to the owner.
