# HCS platform overhaul: design

Date: 2026-12-05 · Branch: `nextjs-rebuild` · Status: draft for approval

## Intent

Historical Campaign Studio (HCS) makes WW2 games on Roblox and runs a faction community around them. The site should be the place players and staff **rely on**: players come to watch the battles, follow the games and their releases, and find their faction; staff and developers come to run the work, from game development to moderation, events and faction orders.

The owner dislikes most of the current site and wants something that "looks like something great". What stays from today is the battle engine (live campaign maps with units, artillery, dogfights, navies, trains, supply and raids) and the `/battles` atlas; almost everything around it changes.

## Goals

1. **Landing page = the war.** It opens on a live battle, full width, with a running combat log over it; the games sit underneath.
2. **Games with labels and a history.** Several games, each labelled (Announced, In development, Early access, Released, Retired), each with its own page showing a version timeline of releases, hotfixes and devlogs, with screenshots.
3. **Two task systems for staff.**
   - **Planner / Releaser** for in-game development: tasks per game; finished tasks become the starting patch notes of a release.
   - **Management Tasks** for staff work, moderation, events and faction members, following the chain of command: Faction Command can task a nation command, which hands it on to anyone below them in role or rank.
4. **A professional staff dashboard**: one console, opening on "my work".
5. **Historically accurate maps**: real headquarters, command posts, camps, bases, airfields, ports, supply dumps, towns and landmark buildings, at their real positions, with sources.
6. **Fast**: noticeably less lag and quicker first load, measured before and after.
7. **Deployable on Vercel** with storage that holds screenshots for free.

## Non-goals

- No chat or real-time messaging (Discord already does this).
- No in-game integration beyond the existing `/api/game/stats` endpoint.
- No public view of either task board. Players never see tasks.
- No user-built custom pages or editable navigation (both removed, see Removals).

## Anti-goals (would be a failure even if it works)

- A generic SaaS look: identical rounded cards, gradient washes, template chrome. The site should read as a WW2 war room, not a startup dashboard.
- Any historical marker placed at a made-up position. A marker with no source does not ship.
- Uploads that can quietly run up a bill. Storage must stay on a free tier and fail clearly when full.
- Pages that freeze while the battle runs, or a battle that keeps burning CPU when nobody is looking at it.

## Constraints

- Next.js 16.5 (App Router, Turbopack). Read `node_modules/next/dist/docs/` before using any API; conventions differ from older Next.js.
- Database: Neon Postgres (already in use; about 10 MB today). Pictures never go in Postgres.
- Hosting: Vercel. The free Hobby plan is for **non-commercial use only**; if HCS earns money (for example Robux game passes), the owner needs Vercel Pro. The owner is told; the build does not depend on it.
- The Neon connection string and passwords are never printed or pasted anywhere. If a browser sign-in opens, the owner finishes it.
- Commit only when the owner asks.

## Approaches considered: where pictures live

| Option | Free allowance | Trade-off | Verdict |
|---|---|---|---|
| **Neon object storage** | 5 GB per project on the Free plan, no per-operation charge | Same account as the database; S3-compatible, so it can move later; the project already declares an `uploads` bucket in `neon.ts` | **Chosen** |
| Vercel Blob | About 1 GB storage and 10 GB transfer a month on Hobby; access is blocked for 30 days if exceeded | Simplest on Vercel, but a fifth of the space and a hard lockout | Fallback |
| Cloudflare R2 | 10 GB, needs a card on file | Another account; the owner wants something totally free | Rejected by owner |

Screenshots are resized in the browser to at most 1920 px wide and saved as WebP (roughly 150–300 KB each), so 5 GB holds well over 15,000 screenshots.

## The design

### 1. Public site

**Header tabs (fixed, not editable):** Battles · Games · Factions · Community. Community holds Announcements, Forums and Players. A "Play" button on the right links to the flagship game on Roblox. Account and notifications stay where they are.

**Landing page (chosen: "War room")**

```
┌──────────────────────────────────────────────────────────────┐
│ HCS   Battles  Games  Factions  Community          [Play]    │
├──────────────────────────────────────────────────────────────┤
│ LIVE · NORMANDY 1944                     ┌ combat log ─────┐ │
│                                          │0614 116th RCT…  │ │
│   (live battle, edge to edge)            │0631 Naval guns… │ │
│                                          │0702 Spitfires…  │ │
│ Omaha holds. Vierville draw open.        └─────────────────┘ │
│ [Watch the battle] [All battles]   campaign: Normandy ▾      │
├──────────────────────────────────────────────────────────────┤
│ [Released] Normandy '44  │ [Early access] Desert Fox │ [In dev] … │
│ v2.4 · 3 days ago        │ v0.9 · today              │ Devlog #6  │
└──────────────────────────────────────────────────────────────┘
```

- The battle is the existing theatre engine at full width. The combat log is the engine's own event feed (it already reports strikes, sinkings and raids), shown over the map's top right.
- The headline under the "LIVE" tag changes with the battle's state, written from the engine's events.
- A campaign switcher picks which of the five campaigns plays.
- The games strip shows every game that isn't Retired: its label, name, latest version and how long ago it shipped.
- Below the fold: the latest releases across all games, then announcements. (Builder's call on exact order.)

**Battles:** the `/battles` atlas and the 16 battle reviews stay as built, restyled to match.

**Games tab:** every game as a row or tile with its label and latest version. Opening a game shows:

**Game page (chosen: "Version timeline")**

```
┌ banner ─────────────────────────────────────────────┐
│ [Early access]  Desert Fox                [Play on Roblox] │
│ North Africa 1941–42 · v0.9                          │
├──────┬──────────────────────────────────────────────┤
│ v0.9 │ [Release] Operation Crusader                 │
│ 5 Dec│ Adds the Crusader III, Matilda II, Tobruk…   │
│      │ [shot][shot][shot]                           │
│v0.8.2│ [Hotfix] Sandstorm frame drops fixed         │
│Devlog│ [Devlog] Modelling the 88 mm Flak  [shot]    │
└──────┴──────────────────────────────────────────────┘
```

- Newest first, one line. Each entry is tagged Release, Hotfix or Devlog. Releases show their screenshots inline; clicking a screenshot opens it large; clicking an entry opens its full patch notes at `/games/[slug]/[entry]`, where `entry` is the version (`v0-9`) or, for a devlog, its title slug.
- Game labels: Announced, In development, Early access, Released, Retired. Set by staff on the game.

**Factions:** the existing faction pages, restyled. **Community:** announcements, forums and the player list, restyled.

### 2. Staff console (chosen: "One console")

One sidebar, grouped by area. Each person sees only what their permissions allow.

```
My work
Planner      Boards · Releases
Management   Tasks · Applications
Community    Factions · Members · Medals · Forums · Announcements
Admin        Games · Roles · Audit log · Settings
```

**My work (home):**
- Assigned to you (and to your units), with priority and due date.
- Waiting for your sign-off (anything In review that you may sign off).
- Orders you gave, with rolled-up progress ("3 of 5 divisions done").
- Every game's status and latest version.

The Ctrl+K command palette stays.

### 3. Tasks

Both systems share one data model and one set of steps: **To do → In progress → In review → Done**. Moving from In review to Done needs someone other than the person who did the work.

Every task has: title, description (Markdown), screenshots, assignee, priority (Low, Medium, High, Urgent), optional due date, comments and a history.

**Planner (in-game development)**
- Every task belongs to a game. The Planner shows a board per game (four columns, drag between columns, keyboard alternative).
- **Releaser:** "Draft release" on a game collects every Done task not yet in a release and offers their titles as the starting patch notes. Staff edit the notes, set the version and kind (Release, Hotfix, Devlog), add screenshots, and publish. Publishing puts it on the game's version timeline and links those tasks to the release.

**Management Tasks**
- Every task belongs to one area: **Staff**, **Moderation**, **Events** or **Faction**.
- **Assignee:** a person or a unit (from the faction → nation → division tree). If a unit, **any of that unit's command staff** (`org_unit_staff`) can act on it.
- **Rank ladder (owner's choice: both rules apply).** Each faction has an ordered list of ranks (for example Private → Sergeant → Lieutenant → Captain → General), managed by staff with `org.manage`. A member's rank replaces today's free-text `rank_title`.
- **Handing down.** Whoever holds a task can pass it to:
  - a unit beneath theirs in the tree;
  - anyone in a unit they are command staff of, or in any unit beneath it, whatever their rank;
  - anyone of lower rank in their own unit or in a unit beneath it.

  Never up the tree, never to a sideways branch (another nation, another faction), never to equal or higher rank outside their command.
- **Staff, Moderation and Events areas** have no tree: there, "below" means a lower role position (`roles.position`), as roles already work.
- **Splitting:** the holder can split a task into sub-tasks for several units beneath them. The parent shows rolled-up progress and is Done only when all its sub-tasks are Done.
- **History:** every hand-off, split, status change and sign-off is recorded on the task and in the audit log.

**Who can open the console.** Anyone holding `dashboard.access`, plus anyone who is command staff of a unit or holds an open task. Those without `dashboard.access` see a reduced console: My work and Tasks only. Players with none of these never see it. *(Builder's call, made in review.)*

**Who sees which tasks.** Holders of `tasks.manage` see every Staff, Moderation and Events task. Everyone else sees the tasks they gave, the tasks they or their units hold, and the tasks beneath those. Planner tasks are visible to everyone with `planner.use`.

**Who can do what (new permissions)**
- `planner.use`: see the Planner, create and work tasks.
- `releases.publish`: publish releases and change a game's label.
- `tasks.manage`: create Management tasks in the Staff, Moderation and Events areas.
- Faction-area tasks need no extra permission: command staff of a unit may task units and people beneath them.
- Sign-off: for Planner tasks, anyone with `planner.use` other than the assignee; for Management tasks, whoever gave the task or anyone above them in the chain.

### 4. Data model (new and changed)

- `faction_ranks`: faction (top-level unit), name, order. `member_org_units.rank_title` becomes `rank_id`.
- `games`: add `status` (announced | in_development | early_access | released | retired) and `banner_image` (object key).
- `game_releases` (replaces `game_news`, data carried over as devlogs): game, version (nullable for devlogs), kind (release | hotfix | devlog), title, slug, body (Markdown), draft flag, published_at, author.
- `media`: object key, owner, width, height, byte size, created_at; linked from releases and tasks through `release_media` and `task_media`.
- `tasks`: system (planner | management), area (dev | staff | moderation | events | faction), game (planner only), parent task, title, body, status, priority, due_at, assignee user or assignee unit (exactly one), created_by, signed_off_by, release (once shipped), timestamps.
- `task_comments`, `task_events` (hand-off and status history).
- Removed: `pages`, `page_blocks`, `tabs` (after their text is moved, see Removals).

### 5. Uploads

- Two buckets in `neon.ts`: `media` (public read: game banners and release screenshots) and `uploads` (private: task screenshots, served through short-lived signed links to staff only).
- Flow: the browser resizes to WebP (max 1920 px, so each file is a few hundred KB), posts it to `/api/media`, and the server stores it in the bucket and records the `media` row. *(Changed while planning: going through the server avoids depending on bucket CORS rules, and resized files sit far below Vercel's 4.5 MB request limit.)*
- Serving: public images through `/media/<key>` with year-long cache headers, so Vercel's CDN holds them and the bucket's free egress isn't spent on repeat views; keys contain a content hash, so a new image always gets a new address. Private images through a staff-only link that redirects to a 10-minute signed URL.
- Limits: 10 MB per original file, 12 images per post or task, image types only. If the 5 GB is full, the upload fails with a clear message to staff.

### 6. Historical map detail

For each of the five campaigns (Normandy, El Alamein, Kursk, the Ardennes, Iwo Jima), add map features at researched positions:

- **Headquarters and command posts:** army, corps and division HQs for both sides (for example Rommel's and Montgomery's tactical HQs at El Alamein, the 352nd Infantry Division's HQ in Normandy, Kuribayashi's command cave at Iwo Jima). The existing `hq` points, which are placeholders, are replaced.
- **Bases and camps:** airfields, ports and anchorages, supply dumps, bivouacs and field hospitals.
- **Towns and buildings:** towns and villages with simple building footprints, plus landmark buildings and strongpoints (for example WN-62, Pointe du Hoc's casemates, Ponyri railway station, Bastogne's Heintz barracks).
- **HQs move.** Where an HQ relocated during the campaign, it is stored with dates, and the map shows it at the position for the phase being played.
- Every feature carries a `source` note (book, map sheet or archive reference). No source, no marker.
- **Separate from the faction pins.** Today's `campaign.hq` points are not historical: they pin the site's own factions on the map, and the engine uses the first two to name and colour the sides. They stay as they are (renamed `factionPins` for clarity). Historical features are a new `features` layer. *(Builder's call, made in review.)*
- **Display only, plus supply.** Historical HQs, camps and towns are drawn and labelled, and hovering shows the unit, dates and source. Supply trucks use the real supply dumps as their depots. No new attack or damage simulation for HQs in this pass. *(Builder's call, made in review: keeps the speed goal safe.)*
- **Which position is shown.** Each feature carries the dates it was there. The landing map shows the position for the campaign clock's date; the review maps show the position for the selected phase's date.
- **Coverage per campaign (minimum):** every army and corps HQ for both sides that falls on the map, the division HQs of the divisions shown, the main airfields, ports or anchorages and supply dumps, and the named strongpoints and landmarks the battle turned on.
- **Buildings:** footprints only where a period source (1940s maps or aerial photographs) gives them. Modern outlines (for example OpenStreetMap) are not used for towns that were destroyed and rebuilt; such a town is drawn as a town marker without footprints.
- **Sources:** a citation is enough (book and page, map sheet, or archive reference), stored in the data next to the feature.
- **Installations in detail (owner, 2026-12-05).** Bases are drawn as places, not dots. Airfields get their runways, taxiways, hangars, dispersal pens, control tower, fuel and bomb stores; ports and naval bases their quays, docks, slipways, warehouses and fuel tanks; army bases and camps their barracks, huts and tents, motor pools, workshops and parade grounds; depots their sheds and stacks (fuel, ammunition, rations, engineer stores); plus rail yards, bunkers and casemates, flak and searchlight sites, radar stations, field hospitals and prisoner-of-war camps where they belong to the campaign. Each installation lists its buildings with kind and outline. Outlines come from period plans, maps or aerial photographs named in the source; where none exists the installation uses a schematic layout for its kind, its tooltip says "Layout schematic", and its position must still be sourced. Tactical maps draw the buildings at their scale; wider maps draw the installation as a symbol, and selecting it opens an inset showing its layout. Supply trucks, trains and aircraft start from and return to the real depots and airfields.
- **Review maps:** the five battles linked to a campaign get their HQs in this pass. The other eleven reviews follow later.

### 7. Speed

- Measure first: landing page load (largest paint, JavaScript size) and frame time while the battle runs, on a mid-range laptop profile. Record numbers before and after.
- The battle engine loads after the page is shown, pauses when it's off screen or the tab is hidden, and is trimmed where profiling shows it spending time (DOM churn, per-frame layout).
- Pages that don't change between visits are built ahead of time; database reads are cached and refreshed when staff change something.
- Images go through `next/image` sizes.
- Target: the landing page shows the battle in under 2.5 s on a typical connection, and the battle holds a smooth frame rate without blocking scrolling.

### 8. Vercel deployment

- Environment variables set in Vercel (not in the repo): database URL, OAuth secrets, `GAME_API_KEY`, bucket credentials.
- Migrations run once against Neon before the first deploy.
- OAuth callback URLs updated to the Vercel domain.
- The Neon password is rotated before going live (carried over from earlier).

### 9. Roblox API keys (added 2026-12-05 at the owner's request)

- **Admin → API keys** (new permission `apikeys.manage`): create a key for one game with a name; the key is shown once and stored only as a SHA-256 hash; list shows name, game, created by, last used; revoke in one click.
- Roblox game servers call the site with `HttpService` and header `x-api-key`:
  1. `POST /api/game/stats` — match stats (exists today; accepts the new keys, and still `GAME_API_KEY` as a fallback until removed).
  2. `GET /api/game/players/<robloxUserId>` — the linked member's faction, unit, rank and site roles, so the game can team players and show rank tags. 404 with a readable note when the Roblox account isn't linked.
  3. `POST /api/game/heartbeat` — `{ serverId, players }` every few minutes; feeds a live/weekly player count shown on the game page and landing strip.
- Each key is scoped to its own game; requests are capped per key (default 120 a minute) with a 429 and `Retry-After` when exceeded.

### 10. Player profiles for the games (added 2026-12-05; owner left the decision to the builder)

**Decision:** the site holds each player's **game profile** and is its source of truth; the game reads and writes it through the API. The game also keeps a copy in its own Roblox DataStore as a fallback, so a site outage never stops anyone playing: on join the game loads from the site, falls back to its DataStore copy if the site doesn't answer within 5 s, and pushes the newer copy when the site is back.

- **Profile shape** (per game, per Roblox user): `level`, `xp`, `stats` (name → number), `unlocks` (list of ids), `loadout` (slot → id), and `extra` (free JSON for anything game-specific). 64 KB cap per profile. A `version` number goes up on every write.
- **API (same keys as section 9):**
  - `GET /api/game/profiles/<robloxUserId>` → `{ version, profile, member }` (`member` is the linked site account's faction, unit, rank and roles, or null). A player with no profile yet gets a default profile at version 0.
  - `PUT /api/game/profiles/<robloxUserId>` with `{ version, profile }` → saves only if `version` matches the stored one (like `UpdateAsync`); otherwise 409 with the current copy so the game can merge.
  - `POST /api/game/profiles/batch` → up to 50 players' stat deltas and xp gains in one call at the end of a match, applied atomically. This respects Roblox's HttpService limit (500 requests a minute per server). The old `/api/game/stats` becomes a thin wrapper over this.
- **On the website:** a member's profile page shows each game's level, xp, stats and unlocks when their Roblox account is linked. Staff with a new `profiles.manage` permission can view and correct any profile from the dashboard (Community → Player profiles), with every edit audited and the version bumped.
- **Luau client:** `docs/roblox-api.md` ships a ready `HcsProfiles` ModuleScript (load with DataStore fallback, versioned save with retry on 409, batched end-of-match stats) to drop into ServerScriptService.

### 11. The whole war (added 2026-12-05 at the owner's request)

The owner asked for every entry on Wikipedia's *List of theaters and campaigns of World War II* (fetched 2026-12-05): the 1931–39 pre-war conflicts, all 1939–45 campaigns, and the contemporary wars the page lists beside them. **Every entry is animated** (owner's choice over an atlas with a few animated battles). Sides go beyond Allies and Axis: resistance movements and civilians are shown too.

**Records.** One record per entry, about 90 after merging duplicates (Continuation War, Lapland War, Battle of Britain, Second Sino-Japanese War, S-Plan and Southern France/Dragoon each appear under several headings; each is one record listed under every heading it belongs to). The link-only "List of military operations in the Nordic countries" is not a record. Headquarters entries (SHAEF, AFHQ, ABDA, Pacific Ocean Areas, South West Pacific Area, China Burma India) are records of kind *command*. Parent entries (Western Front 1944–45, North Africa, Italy, Pacific War, Burma, Japan, Soviet–Japanese War, Battle of the Atlantic) are records whose children are records of their own. The 16 existing battle reviews stay and are linked from the campaign they belong to; the five full simulations become the records for Normandy, the Western Desert (El Alamein), the Eastern Front (Kursk), the Siegfried Line/Ardennes and Volcano and Ryukyu Islands (Iwo Jima) scenes.

**Five kinds of animation**, chosen per record:
- *Tactical*: today's engine, a battlefield a few dozen km across: units, artillery, air, navy, supply, raids.
- *Operational*: a front or theatre hundreds to thousands of km across. Armies and corps move between dated phases, the front line is redrawn for each phase, and key battles are markers linking to their own record or review. For long or vast entries (Eastern Front, Second Sino-Japanese War, Pacific War, Italy, Burma).
- *Naval*: convoys and their escorts, U-boat or surface-raider groups, ports and air-cover ranges (the mid-Atlantic gap), with sinkings as dated markers.
- *Air*: bomber streams from bases to targets, fighters, flak belts and radar chains (Chain Home).
- *Command*: a headquarters' area of responsibility for each date and its moves between locations.

**Forces instead of two sides.** Each record lists its forces: name, nations and bloc. Blocs: Allies, Axis, resistance, civilians, neutral, other. Only listed pairs fight each other, so co-belligerents (Germany and the USSR in Poland in 1939) never do. Colours: Allied blue and Axis red only for those blocs; resistance green; civilians stone grey; the two sides of a war outside the Allied/Axis split (Spain 1936–39, China 1927–50, Finland–USSR 1939–40, Ecuador–Peru) get the two remaining palette colours, named in the legend. A country is coloured by its role in that record, not by the side it ended the war on.

**Civilians and atrocities.** Civilians are shown as non-combatants: refugee columns, evacuations, besieged or bombed cities, with dated figures and sources in the record's text. The animation never shows civilians being attacked, and civilian markers are never targets. Massacres, the Holocaust and other atrocities are stated plainly in the record's text with sources where they belong to the campaign; they are not animated. Hiroshima and Nagasaki: the map shows the B-29 routes from Tinian and the two cities with the date and time, then the record's sourced text; no explosion effect.

**Resistance.** Partisans and resistance movements are a force: they appear in their regions, cut railways and roads (sabotage markers on the rail and road layer) and ambush columns, using the existing raid mechanics.

**Accuracy.** Every record carries at least two sources, at least one of them a published or official history (not only Wikipedia). Dates follow the list page; where a source differs, the record says so. §6's rules apply to every record: every placed feature carries a source, positions are dated, no period source means no building footprints. Operational records place army-group and army HQs and the main bases; tactical records meet §6's full minimum.

**Pages.** `/battles` becomes the atlas of the whole war: a world overview map with a marker per record and a year slider, then the records grouped by section (Pre-war, the war by theatre and front, Contemporary wars), each with dates, kind and a link. `/battles/[id]` serves both new records and the existing reviews (ids must not collide): the animation, a forces panel (every bloc, including resistance and civilians), the phases, outcome and aftermath, and sources. The landing page shuffle draws from every record.

**Speed.** The atlas index reads only a light catalogue (names, dates, places). Each record's scene data is its own module, loaded with `import()` when its page or the landing shuffle needs it, so adding records does not grow any page's first load.

### 12. Medals by faction and nation (added 2026-12-05 at the owner's request)

Medals are either **general** (site-wide, not tied to any theatre, front or faction) or **belong to an org unit**: a faction, a nation, or any unit beneath. Both kinds live side by side.

- **Pictures.** Each medal can have a ribbon image (the bar worn in a ribbon rack, about 35:10) and a medal image (the decoration itself, transparent background works). Both are uploaded through the same image pipeline as screenshots (§5: resized WebP in the public bucket, content-hash keys), so alpha is kept. Without pictures, the existing colour and icon are the fallback (a plain ribbon in the medal's colour).
- **Order of wear.** Each medal has a precedence number within its owner (general medals, then each faction's own). Profiles show a ribbon rack in order of wear (general medals first, then the member's faction and nation medals, highest unit first) and a medal case with the large pictures, award dates, who awarded them and the citation.
- **Who creates and edits.** General medals: holders of `career.manage` (today's medal permission). A unit's medals: the command staff of that unit or of any unit above it, and `career.manage` holders whose org scope covers the unit (same scoping as Task 5's rank ladders).
- **Who awards.** A general medal: `career.manage` holders. A unit's medal: the command staff of that unit or above, to members of that unit or any unit beneath it; `career.manage` holders whose scope covers the unit. Awards record who gave them and a citation; revoking is audited.
- **Moving units.** If a unit moves to another faction, its own medals move with it; awards already given stay on the member's record.
- **Deleting.** A medal that has been awarded can't be deleted, only retired (no new awards, existing awards stay visible).
- **Console.** Medals sit under Community. Command staff (the "tasks" console tier) reach a Medals page for their own units' medals, so the console access rules gain a medals path for them.

### 13. Profiles, followers and posts (added 2026-12-05 at the owner's request)

The owner wants "a better profile system" with followers, posts, titles, ranks and better dog tags. Choices made by the owner: a full feed; titles from staff grants, earned automatically, and the faction rank; dog tags by nation.

**Profile page.** A banner image (uploaded) behind the avatar; the name with the member's chosen title under it; their faction rank with its insignia next to the name; unit and faction; the dog tags; follower and following counts with a Follow button; then tabs: **Posts**, **Service record** (assignments, service history, the ribbon rack and medal case from §12, the combat record from the game profiles of §10), **About** (a short bio, Discord and Roblox links), and **Disciplinary** (only the member and staff with `career.manage` see it, as today). Staff tools (award a medal, issue a warning) move into a "Staff actions" menu on the profile instead of a block under it.

**Titles.**
- *Staff-granted:* staff with `career.manage` create titles (name, description, colour) and grant or revoke them.
- *Earned:* titles with a rule unlock on their own and are kept once earned. Rule kinds: days since joining ≥ N; medals held ≥ N; holds a given medal; game level ≥ N in a given game (from `game_profiles`); a game stat ≥ N (e.g. kills). Rules are checked when the inputs change (medal awarded, profile batch saved) and when the profile is viewed, cheaply.
- *Faction rank:* the rank from the faction's ladder (§5 rank ladders) shows as the rank, with an insignia image uploaded per rank in the ladder editor.
- The member picks which earned or granted title shows under their name; the rank always shows.

**Dog tags by nation.** Each faction or nation unit has a tag style; a member uses the nearest style up their unit tree. Styles, after the real WWII patterns: **US** (pair of stamped stainless tags on a ball chain, notched: name, service number, tetanus year, blood type), **German** (zinc oval *Erkennungsmarke*, perforated to break in half, both halves stamped with unit abbreviation, roll number and blood group), **British** (pair of compressed-fibre discs, green octagon and red circle, stamped name and number), **Soviet** (black bakelite capsule with a rolled paper slip), **Japanese** (brass tag stamped with unit and number), **French** (oval zinc split tag), **Italian** (oval split *piastrina*). Stamped with the member's name, service number (from their file number), unit, rank and an optional blood group the member picks for roleplay. Religion is never shown. Drawn as SVG with a metal look; they tilt slightly on hover and respect reduced motion.

**Followers.** Members follow each other; counts and lists on the profile; a member can remove a follower. Following is public.

**Posts and the feed.**
- Members post text (plain text with links, up to 2,000 characters) and up to 4 images (the §5 pipeline) on their profile. Posts can be edited for 15 minutes and deleted by their author.
- **Feed** page under Community: "Following" (people you follow and you) and "Everyone", newest first, loaded in pages.
- Reactions: a small fixed set in the site's register (salute, medal, flag, laugh), one per member per post.
- Comments: plain text, up to 1,000 characters, one level (no threads).
- Reading is public like profiles; posting, reacting, commenting and following need sign-in.
- Rate limits: 10 posts and 60 comments per member per hour.
- Notifications (existing `notifications` table): new follower, comment on your post, reactions batched per post.

**Moderation.** Members report a post or comment with a reason. Reports land in a **Reports** page under Management for staff with the new `posts.moderate` permission, who can remove the item with a reason (the author is notified) or dismiss the report. Removed items disappear for everyone but the author and moderators. All actions are audited.

## Removals

- **Custom page builder** (`/p/[slug]`, block editor) and **navigation editor** (`/t/[slug]`, tabs table).
- The existing pages are Home, Community Rules, Privacy Policy and Terms of Service. Rules, Privacy and Terms become fixed pages (`/rules`, `/privacy`, `/terms`, linked from the footer) whose Markdown text is edited in Settings; their current text is migrated. Home's card grid is dropped. The three tabs (Announcements, Forums, Factions) are replaced by the fixed header.

**What survives from today's landing page.** The "Enlist with Discord" sign-in stays: in the header for signed-out visitors and as the primary button on the landing page's game strip. The hero title is replaced by the battle headline; the editable hero stats and the small-screen faction list are dropped (factions have their own tab). Footer text stays editable in Settings.
- Announcements, forums, medals and career records, and applications **stay**.

## Order of work

1. Storage: buckets, upload flow, `media` table.
2. Games: labels and `game_releases` (with the `game_news` data moved across).
3. Tasks: data model, Planner boards, Releaser.
4. Management Tasks with chain-of-command hand-off.
5. Staff console: new sidebar and My work home, removals.
6. Public site: header, landing page, games pages, restyle.
7. Historical map detail, then the whole war (§11): engine and catalogue first, then the records in batches by theatre.
8. Speed pass (measured).
9. Vercel deployment.

## Left to the builder

- Exact visual styling within the chosen layouts, keeping to the anti-goals.
- Order of the sections below the fold on the landing page.
- Board drag-and-drop implementation, as long as there is a keyboard way to move tasks.
- How the combat log's headline sentences are worded.
- Which research sources to use, as long as each marker carries one.
