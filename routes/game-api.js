const express = require("express");
const db = require("../db");

const router = express.Router();

function requireGameApiKey(req, res, next) {
  const key = req.headers["x-api-key"];
  if (!process.env.GAME_API_KEY) {
    return res.status(500).json({ error: "GAME_API_KEY is not configured on the server." });
  }
  if (key !== process.env.GAME_API_KEY) {
    return res.status(401).json({ error: "Invalid API key." });
  }
  next();
}

// Called from the Roblox game (server-side script) at the end of a match
// or on an interval. Body: { robloxUserId, kills, deaths, assists, win,
// playtimeMinutes }. Deltas are added to whatever's already stored.
// If that Roblox account isn't linked to a site profile yet, this is a
// no-op (202) rather than an error — nothing to attribute the stats to.
router.post("/stats", requireGameApiKey, (req, res) => {
  const { robloxUserId, kills, deaths, assists, win, loss, playtimeMinutes } = req.body || {};
  if (!robloxUserId) return res.status(400).json({ error: "robloxUserId is required." });

  const link = db
    .prepare("SELECT user_id FROM linked_accounts WHERE provider = 'roblox' AND provider_account_id = ?")
    .get(String(robloxUserId));
  if (!link) {
    return res.status(202).json({ ok: false, note: "This Roblox account isn't linked to a site profile yet." });
  }

  db.prepare(
    `INSERT INTO member_stats (user_id, kills, deaths, assists, wins, losses, playtime_minutes, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET
       kills = kills + excluded.kills,
       deaths = deaths + excluded.deaths,
       assists = assists + excluded.assists,
       wins = wins + excluded.wins,
       losses = losses + excluded.losses,
       playtime_minutes = playtime_minutes + excluded.playtime_minutes,
       updated_at = datetime('now')`
  ).run(
    link.user_id,
    Number(kills) || 0,
    Number(deaths) || 0,
    Number(assists) || 0,
    win ? 1 : 0,
    loss ? 1 : 0,
    Number(playtimeMinutes) || 0
  );

  res.json({ ok: true });
});

module.exports = router;
