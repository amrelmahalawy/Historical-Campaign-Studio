# Roblox game API

Roblox game servers talk to the site over HTTPS with `HttpService`. The site holds each player's game profile and is its source of truth. Each game also keeps a copy in its own DataStore, so players can keep playing if the site is down.

## Keys

- Create a key in **Dashboard → Admin → API keys** (needs the "Create and revoke Roblox API keys" permission). Pick the game, give the key a name, and set its request limit (requests a minute, 10 to 100,000, default 1,000). You can change the limit later in the key list.
- The key (`hcs_` followed by 40 letters and digits) is shown **once**. The site stores only its SHA-256 hash, so a lost key can't be recovered. Revoke it and create another.
- A key works for its own game only. Every request reads and writes that game's profiles.
- Revoking a key takes effect on the next request (401).
- The older single `GAME_API_KEY` environment variable is still accepted while it is set, with a limit of 1,000 requests a minute. It writes to the flagship game (the first released game with a Roblox link, otherwise the first one in early access), or to the first game in the list when no game qualifies. Move your servers to a dashboard key, then remove the variable.

### Where the key lives in your place

The key must only ever be readable by server code.

1. **Preferred: the Secrets store.** In the Creator Hub, open your experience's settings, find *Secrets*, and add a secret named `hcs_api_key` (restrict it to your site's domain if offered). Server scripts read it with `HttpService:GetSecret("hcs_api_key")`. The value comes back as a `Secret` object that `RequestAsync` accepts as a header value; your scripts can't print its contents. Studio play-testing needs the secret set up for Studio too; check the current Roblox documentation for how (it has changed over time, and we haven't pinned the exact steps).
2. **Fallback: a `StringValue` named `HcsApiKey` in `ServerStorage`** (or inside a script in `ServerScriptService`). Clients can't see either of those. The value is saved in the place file, though, so anyone with edit access to the place can read it.

Never put the key in `ReplicatedStorage`, `Workspace`, `StarterPlayer`, `StarterGui`, a `LocalScript` or a `ModuleScript` that clients can require. Anything replicated to clients can be read by exploiters.

Also turn on **Game Settings → Security → Allow HTTP Requests**.

## Requests

Base URL: your site, e.g. `https://example.com`. Every request sends:

| Header | Value |
| --- | --- |
| `x-api-key` | your key |
| `Content-Type` | `application/json` (for requests with a body) |

`robloxUserId` is the player's `UserId`, 1 to 20 digits.

### `GET /api/game/players/<robloxUserId>`

The site member who linked this Roblox account, so the game can team players and show rank tags.

```json
{ "displayName": "Sgt. Example", "faction": "Allied Powers", "unit": "United States", "rank": "Sergeant", "roles": ["Veteran"] }
```

- `404 { "error": "No site account is linked to that Roblox user." }` when nobody has linked it.
- `faction`, `unit` and `rank` are `null` when the member has none. The profile GET below returns the same object as `member`, so you only need this endpoint when you don't load the profile.

### `GET /api/game/profiles/<robloxUserId>`

Returns the player's profile for your game, and the site member who linked that Roblox account.

```json
{
  "version": 4,
  "profile": {
    "level": 3,
    "xp": 450,
    "stats": { "kills": 12, "deaths": 4 },
    "unlocks": ["m1_garand"],
    "loadout": { "primary": "m1_garand" },
    "extra": {}
  },
  "member": {
    "displayName": "Sgt. Example",
    "faction": "Allied Powers",
    "unit": "United States",
    "rank": "Sergeant",
    "roles": ["Veteran"]
  }
}
```

- A player with no profile yet gets the default profile (`level` 1, `xp` 0, everything else empty) at `version` 0.
- `member` is `null` when the Roblox account isn't linked to a site account. `faction`, `unit` and `rank` are `null` when the member has none.

### `PUT /api/game/profiles/<robloxUserId>`

Saves the whole profile, but only if nobody wrote since you loaded it (like `UpdateAsync`).

Body: `{ "version": <the version you loaded>, "profile": { … } }`

- `200 { "version": 5 }`: saved. Use the new version for your next save.
- `409 { "error": "Profile changed since you loaded it.", "current": { "version": 6, "profile": { … } } }`: someone else wrote (another server, an end-of-match batch, or staff). Merge your changes into `current.profile` and PUT again with `current.version`.
- `400 { "error": "…" }`: the profile breaks a rule below. The message says which.

Use `version: 0` to create a profile that doesn't exist yet. `version` is at most 2,147,483,647.

Profile rules:

| Part | Rule |
| --- | --- |
| `level` | whole number, 1 or more |
| `xp` | whole number, 0 or more |
| `stats` | at most 100; names are 1 to 32 lowercase letters, digits or underscores (`kills`, `playtime_minutes`), but not `__proto__`, `constructor` or `prototype`; values are numbers, 0 or more |
| `unlocks` | at most 1000 ids, each 1 to 64 characters |
| `loadout` | at most 50 slots; slot names up to 32 characters, ids up to 64 |
| `extra` | any JSON object, for anything game-specific |
| whole profile | at most 64 KB as JSON |

Missing parts are filled from the default profile; unknown top-level fields are dropped.

### `POST /api/game/profiles/batch`

End-of-match results for up to 50 players in one call. All entries are applied together, or none are.

```json
{
  "entries": [
    { "robloxUserId": "123", "xp": 70, "stats": { "kills": 3, "deaths": 1 } },
    { "robloxUserId": "456", "xp": 20, "stats": { "wins": 1 } }
  ]
}
```

- `xp` and each stat are **changes**, whole numbers from -1,000,000 to 1,000,000. Nothing goes below 0.
- Level rises automatically with xp: level = floor(√(xp ÷ 100)) + 1, so level 2 at 100 xp, 3 at 400, 4 at 900. Level never drops (staff may have set it higher).
- A player without a profile gets one. Each player's `version` goes up by one.
- Response: `200 { "ok": true, "updated": 2, "versions": { "123": 7, "456": 1 } }`, each player's new version. Use it as the version for that player's next PUT. `400` names the entry and the rule if any entry is invalid or would push a profile past its limits.

### `POST /api/game/heartbeat`

Every 2 minutes or so, from each server: `{ "serverId": "<game.JobId>", "players": 12 }`.

- `serverId` is 1 to 64 characters; `players` is 0 to 700.
- The site shows the live player count (servers heard from in the last 10 minutes) and the highest count of the last 7 days.
- Response: `200 { "ok": true }`.

### `POST /api/game/stats` (older endpoint)

Kept so existing scripts keep working. Body: `{ robloxUserId, kills?, deaths?, assists?, win?, loss?, playtimeMinutes? }`, all changes. It is applied as one batch entry with stats `kills`, `deaths`, `assists`, `wins`, `losses` and `playtime_minutes`, and also added to the linked member's service record.

- `200 { "ok": true, "linked": true }`
- `202 { "ok": true, "linked": false, "note": "…" }`: the profile was updated, but the Roblox account isn't linked, so there's no service record to update.

A body whose numbers are all zero leaves the profile untouched. New code should use the batch endpoint.

### Errors and limits

| Status | Meaning |
| --- | --- |
| 400 | The body or id is invalid; `error` says why. |
| 401 | Missing, wrong or revoked key. |
| 409 | Version conflict (PUT only). |
| 413 | The body is over 128 KB (8 KB for stats, 4 KB for heartbeat). |
| 429 | Over **this key's request limit** (set per key in the dashboard, default 1,000 a minute). Wait the number of seconds in the `Retry-After` header. |

The limit counts every server using the key together. It is counted separately on each site instance, so when the site runs on several instances (as it does on Vercel), the real ceiling is somewhat higher and not exact. Treat it as a guard against runaway scripts, not a quota. Roblox separately allows each server 500 HTTP requests a minute. Batch your match results, and don't save profiles more often than you need to: on leave, on shutdown, and every few minutes at most.

A rough budget per key: each server sends a heartbeat every 2 minutes, plus one GET when a player joins, one PUT when they leave (two on a conflict), and one batch per match.

## The `HcsProfiles` module

A ModuleScript for `ServerScriptService`. It:

- loads a profile on join, waiting at most 5 seconds for the site, then falls back to the DataStore copy and marks the session `offline`;
- saves with the version it loaded; on a 409 it merges (highest value of each stat, xp and level, union of unlocks, this server's loadout and extra) and retries once; it always writes the DataStore copy as well, flagged for upload if the site didn't take it;
- uploads a flagged DataStore copy the next time that player loads with the site reachable, merging it the same way;
- sends end-of-match results in one batch call, and takes each player's new version from the response;
- sends a heartbeat every 120 seconds (not in Studio);
- never saves the same player twice at once: leaving and shutting down share one save.

**Staff corrections.** Edit a profile in the dashboard while the player is offline. The game merges by keeping the higher value, so lowering a stat while they play gets undone by their next save.

**About the 5-second timeout.** `HttpService:RequestAsync` has no timeout parameter. Roblox applies its own, longer, timeout. The module races the request against a 5-second `task.delay` timer: whichever finishes first wins, and a late response is ignored.

```lua
--!strict
-- HcsProfiles: player profiles stored on the HCS site, with a DataStore fallback.
-- Put this ModuleScript in ServerScriptService. Server-only: never require it from a LocalScript.

local DataStoreService = game:GetService("DataStoreService")
local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ServerStorage = game:GetService("ServerStorage")

local BASE_URL = "https://example.com" -- your site, no trailing slash
local TIMEOUT_SECONDS = 5
local HEARTBEAT_SECONDS = 120
local BATCH_SIZE = 50

local store = DataStoreService:GetDataStore("HcsProfiles_v1")

export type Profile = {
	level: number,
	xp: number,
	stats: { [string]: number },
	unlocks: { string },
	loadout: { [string]: string },
	extra: { [string]: any },
}

export type Session = {
	version: number,
	profile: Profile,
	member: any?,
	offline: boolean,
	saving: boolean, -- a save is in flight
	released: boolean, -- the final save (leave or shutdown) has started
}

local HcsProfiles = {}
local sessions: { [number]: Session } = {}

local function defaultProfile(): Profile
	return { level = 1, xp = 0, stats = {}, unlocks = {}, loadout = {}, extra = {} }
end

-- Fill any missing parts, so older copies always have every field.
local function normalise(p: any): Profile
	local out = defaultProfile()
	if type(p) == "table" then
		for k, v in pairs(p) do
			(out :: any)[k] = v
		end
	end
	return out
end

-- The key comes from the Secrets store first, then ServerStorage. Never from anything clients can see.
local function apiKey(): any
	local ok, secret = pcall(function()
		return HttpService:GetSecret("hcs_api_key")
	end)
	if ok and secret then
		return secret
	end
	local holder = ServerStorage:FindFirstChild("HcsApiKey")
	if holder and holder:IsA("StringValue") and holder.Value ~= "" then
		return holder.Value
	end
	return nil
end

local API_KEY = apiKey()
if not API_KEY then
	warn("HcsProfiles: no API key. Add the hcs_api_key secret, or a StringValue named HcsApiKey in ServerStorage.")
end

-- RequestAsync has no timeout parameter, so race it against a timer.
-- Returns (true, response) or (false, reason). A response that arrives after the timer is ignored.
local function requestWithTimeout(request: { [string]: any }, timeout: number): (boolean, any)
	local caller = coroutine.running()
	local finished, waiting = false, false
	local ok: boolean, result: any = false, "timeout"

	local function finish(success: boolean, value: any)
		if finished then
			return
		end
		finished = true
		ok, result = success, value
		if waiting then
			task.spawn(caller)
		end
	end

	task.spawn(function()
		finish(pcall(function()
			return HttpService:RequestAsync(request)
		end))
	end)
	task.delay(timeout, finish, false, "timeout")

	if not finished then
		waiting = true
		coroutine.yield()
	end
	return ok, result
end

-- Calls the site. Returns (statusCode, decodedBody) or (nil, reason) when the site can't be reached.
local function call(method: string, path: string, body: any?, timeout: number?): (number?, any)
	if not API_KEY then
		return nil, "no api key"
	end
	local request: { [string]: any } = {
		Url = BASE_URL .. path,
		Method = method,
		Headers = { ["x-api-key"] = API_KEY, ["Content-Type"] = "application/json" },
	}
	if body ~= nil then
		request.Body = HttpService:JSONEncode(body)
	end
	local ok, response = requestWithTimeout(request, timeout or TIMEOUT_SECONDS)
	if not ok then
		return nil, response
	end
	local decoded = nil
	if response.Body and response.Body ~= "" then
		local parsed, value = pcall(function()
			return HttpService:JSONDecode(response.Body)
		end)
		if parsed then
			decoded = value
		end
	end
	return response.StatusCode, decoded
end

local function storeKey(userId: number): string
	return "player_" .. tostring(userId)
end

-- DataStore copy: { version, profile, dirty, savedAt }. dirty = the site hasn't got this copy yet.
local function readCopy(userId: number): any
	local ok, value = pcall(function()
		return store:GetAsync(storeKey(userId))
	end)
	if ok then
		return value
	end
	warn("HcsProfiles: DataStore read failed for", userId, value)
	return nil
end

local function writeCopy(userId: number, session: Session, dirty: boolean)
	local ok, err = pcall(function()
		store:UpdateAsync(storeKey(userId), function()
			return { version = session.version, profile = session.profile, dirty = dirty, savedAt = os.time() }
		end)
	end)
	if not ok then
		warn("HcsProfiles: DataStore write failed for", userId, err)
	end
end

-- Merge two copies of a profile: highest of each stat, xp and level, union of unlocks.
-- Loadout and extra come from `mine` (this server's live session), filled in from `theirs`.
local function merge(theirs: Profile, mine: Profile): Profile
	local out = normalise(theirs)
	out.level = math.max(out.level, mine.level)
	out.xp = math.max(out.xp, mine.xp)
	for name, value in pairs(mine.stats) do
		out.stats[name] = math.max(out.stats[name] or 0, value)
	end
	local seen = {}
	for _, id in ipairs(out.unlocks) do
		seen[id] = true
	end
	for _, id in ipairs(mine.unlocks) do
		if not seen[id] then
			seen[id] = true
			table.insert(out.unlocks, id)
		end
	end
	for slot, id in pairs(mine.loadout) do
		out.loadout[slot] = id
	end
	for k, v in pairs(mine.extra) do
		out.extra[k] = v
	end
	return out
end

-- PUT with the session's version; on a 409, merge into the site's copy and retry once.
local function push(userId: number, session: Session): boolean
	local status, body = call("PUT", "/api/game/profiles/" .. userId, { version = session.version, profile = session.profile })
	if status == 409 and body and body.current then
		session.profile = merge(normalise(body.current.profile), session.profile)
		session.version = body.current.version
		status, body = call("PUT", "/api/game/profiles/" .. userId, { version = session.version, profile = session.profile })
	end
	if status == 200 and body then
		session.version = body.version
		session.offline = false
		return true
	end
	warn("HcsProfiles: save to site failed for", userId, status, body and body.error)
	return false
end

-- Load a player's profile. Waits at most 5 s for the site, then uses the DataStore copy.
function HcsProfiles.load(player: Player): Session
	local userId = player.UserId
	local status, body = call("GET", "/api/game/profiles/" .. userId)
	local session: Session

	if status == 200 and body then
		session = {
			version = body.version,
			profile = normalise(body.profile),
			member = body.member,
			offline = false,
			saving = false,
			released = false,
		}
		-- A copy saved while the site was down: upload it now, merged with the site's copy.
		local copy = readCopy(userId)
		if copy and copy.dirty and copy.profile then
			session.profile = merge(session.profile, normalise(copy.profile))
			if push(userId, session) then
				writeCopy(userId, session, false)
			end
		end
	else
		local copy = readCopy(userId)
		session = {
			version = (copy and copy.version) or 0,
			profile = normalise(copy and copy.profile),
			member = nil,
			offline = true,
			saving = false,
			released = false,
		}
		warn("HcsProfiles: site unavailable for", userId, status or body, "- using the DataStore copy")
	end

	-- The player may have left while we waited. Don't keep a session nobody will release.
	-- Anything not yet on the site is still flagged in the DataStore copy for next time.
	if player.Parent == nil then
		return session
	end
	sessions[userId] = session
	return session
end

function HcsProfiles.get(player: Player): Session?
	return sessions[player.UserId]
end

-- One save per session at a time: a second caller waits for the first to finish.
-- push runs in pcall: if game code put something JSONEncode can't handle (an Instance, a
-- function) in the profile, the save fails with a warning instead of leaving `saving` stuck.
local function saveSession(userId: number, session: Session): boolean
	while session.saving do
		task.wait(0.1)
	end
	session.saving = true
	local ok, saved = pcall(push, userId, session)
	if not ok then
		warn("HcsProfiles: save failed for", userId, saved)
	end
	local siteHasIt = ok and saved == true
	-- writeCopy has its own pcall, so `saving` is always cleared below.
	writeCopy(userId, session, not siteHasIt)
	session.saving = false
	return siteHasIt
end

-- Save a player's profile to the site (versioned, one retry on conflict) and always to the DataStore.
-- Does nothing once the final save (leave or shutdown) has started.
function HcsProfiles.save(player: Player): boolean
	local session = sessions[player.UserId]
	if not session or session.released then
		return false
	end
	while session.saving do
		task.wait(0.1)
	end
	-- The final save may have started while we waited.
	if session.released then
		return false
	end
	return saveSession(player.UserId, session)
end

-- The last save for a session. Runs once, whether leaving or shutdown asks first.
-- The session stays in `sessions` until its save finishes, so shutdown can wait for it,
-- and is removed even if the save fails.
local function release(userId: number)
	local session = sessions[userId]
	if not session or session.released then
		return
	end
	session.released = true
	local ok, err = pcall(saveSession, userId, session)
	if not ok then
		warn("HcsProfiles: final save failed for", userId, err)
	end
	sessions[userId] = nil
end

-- End-of-match results: { { player = Player (or userId = number), xp = number?, stats = { [string]: number }? }, ... }
-- Values are changes. One batch call per 50 players. Live sessions get the same changes,
-- and take the new version from the response when nobody else wrote in between,
-- so the next save doesn't need to merge.
function HcsProfiles.reportMatch(results: { { [string]: any } }): boolean
	local entries = {}
	for _, r in ipairs(results) do
		local userId = r.userId or (r.player and r.player.UserId)
		if userId then
			table.insert(entries, { robloxUserId = tostring(userId), xp = r.xp, stats = r.stats })
			local session = sessions[userId]
			if session then
				local p = session.profile
				p.xp = math.max(0, p.xp + (r.xp or 0))
				p.level = math.max(p.level, math.floor(math.sqrt(p.xp / 100)) + 1)
				for name, delta in pairs(r.stats or {}) do
					p.stats[name] = math.max(0, (p.stats[name] or 0) + delta)
				end
			end
		end
	end

	local allOk = true
	for i = 1, #entries, BATCH_SIZE do
		local chunk = table.move(entries, i, math.min(i + BATCH_SIZE - 1, #entries), 1, {})
		local status, body = call("POST", "/api/game/profiles/batch", { entries = chunk }, 10)
		if status == 200 and body and body.versions then
			for id, version in pairs(body.versions) do
				local session = sessions[tonumber(id) :: number]
				-- The batch adds exactly one version. Anything more means another writer
				-- (staff, another server): keep the old version so the next save merges.
				if session and session.version == version - 1 then
					session.version = version
				end
			end
		else
			allOk = false
			warn("HcsProfiles: match report failed", status, body and body.error)
		end
	end
	return allOk
end

-- Heartbeat: this server's player count, every 120 s. Not from Studio, so tests don't count as players.
task.spawn(function()
	if RunService:IsStudio() then
		return
	end
	local serverId = game.JobId
	while true do
		call("POST", "/api/game/heartbeat", { serverId = serverId, players = #Players:GetPlayers() })
		task.wait(HEARTBEAT_SECONDS)
	end
end)

Players.PlayerAdded:Connect(function(player)
	HcsProfiles.load(player)
end)

Players.PlayerRemoving:Connect(function(player)
	release(player.UserId)
end)

-- On shutdown, release every session not already being released, in parallel, then wait for
-- all of them, including saves PlayerRemoving started. Sessions from loads that finish during
-- the wait are released too. Roblox allows about 30 seconds here.
game:BindToClose(function()
	local function releaseRemaining()
		for userId, session in pairs(sessions) do
			if not session.released then
				task.spawn(release, userId)
			end
		end
	end
	releaseRemaining()
	local deadline = os.clock() + 25
	while next(sessions) ~= nil and os.clock() < deadline do
		task.wait(0.5)
		releaseRemaining()
	end
end)

-- Players who joined before this module ran.
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(HcsProfiles.load, player)
end

return HcsProfiles
```

### Using it

```lua
local HcsProfiles = require(game:GetService("ServerScriptService").HcsProfiles)

-- Read and change a profile during play.
local session = HcsProfiles.get(player)
if session then
	session.profile.loadout.primary = "m1_garand"
	if session.member then
		print(player.Name, "is", session.member.rank, "in", session.member.unit)
	end
end

-- At the end of a match.
HcsProfiles.reportMatch({
	{ player = winner, xp = 120, stats = { kills = 7, wins = 1 } },
	{ player = loser, xp = 40, stats = { kills = 2, losses = 1 } },
})
```

### Notes and things to check against current Roblox docs

- `HttpService:RequestAsync` returns `{ Success, StatusCode, StatusMessage, Headers, Body }`. It doesn't throw on 4xx or 5xx, only when the request can't be made (HTTP requests off, bad URL, network failure), which is why it runs inside `pcall`.
- Using a `Secret` from `GetSecret` as a header value is how Roblox documents Secrets. If `GetSecret` errors (for example, the secret isn't configured for the place you're testing in), the module falls back to `ServerStorage.HcsApiKey`.
- The heartbeat loop does nothing in Studio (`RunService:IsStudio()`), so play-tests never count as live players.
- Two servers holding the same player at once (rare, e.g. a fast server hop) is handled by the version check: the second save gets a 409 and merges.
- On a 429, loads fall back to the DataStore copy and saves are flagged for upload. Check the server output for "HcsProfiles:" warnings.
