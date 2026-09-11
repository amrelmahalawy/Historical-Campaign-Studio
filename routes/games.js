const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { logAction } = require("../lib/audit");

const router = express.Router();

router.get("/", (req, res) => {
  const games = db.prepare("SELECT * FROM games ORDER BY position ASC, id ASC").all();
  res.json({ games });
});

router.get("/by-slug/:slug", (req, res) => {
  const game = db.prepare("SELECT * FROM games WHERE slug = ?").get(req.params.slug);
  if (!game) return res.status(404).json({ error: "Not found." });
  const news = db.prepare("SELECT * FROM game_news WHERE game_id = ? ORDER BY published_at DESC").all(game.id);
  res.json({ game, news });
});

router.post("/", requirePermission(PERMISSIONS.GAMES_MANAGE), (req, res) => {
  const { title, slug, description, robloxUrl, bannerColor, position } = req.body || {};
  if (!title || !slug) return res.status(400).json({ error: "Title and slug are required." });
  try {
    const result = db
      .prepare(
        "INSERT INTO games (title, slug, description, roblox_url, banner_color, position) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(title, String(slug).trim().toLowerCase().replace(/\s+/g, "-"), description || null, robloxUrl || null, bannerColor || "#1C4E5D", Number(position) || 0);
    logAction(req.session.userId, "game.create", "game", result.lastInsertRowid, { title });
    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message.includes("UNIQUE") ? "That slug is already used." : "Could not create." });
  }
});

router.put("/:id", requirePermission(PERMISSIONS.GAMES_MANAGE), (req, res) => {
  const game = db.prepare("SELECT * FROM games WHERE id = ?").get(req.params.id);
  if (!game) return res.status(404).json({ error: "Not found." });
  const { title, description, robloxUrl, bannerColor, position } = req.body || {};
  db.prepare("UPDATE games SET title = ?, description = ?, roblox_url = ?, banner_color = ?, position = ? WHERE id = ?").run(
    title || game.title,
    description !== undefined ? description : game.description,
    robloxUrl !== undefined ? robloxUrl : game.roblox_url,
    bannerColor || game.banner_color,
    position !== undefined ? Number(position) : game.position,
    req.params.id
  );
  logAction(req.session.userId, "game.update", "game", req.params.id, { title: title || game.title });
  res.json({ ok: true });
});

router.delete("/:id", requirePermission(PERMISSIONS.GAMES_MANAGE), (req, res) => {
  db.prepare("DELETE FROM games WHERE id = ?").run(req.params.id);
  logAction(req.session.userId, "game.delete", "game", req.params.id, null);
  res.json({ ok: true });
});

router.post("/:id/news", requirePermission(PERMISSIONS.GAMES_MANAGE), (req, res) => {
  const { title, body } = req.body || {};
  if (!title || !body) return res.status(400).json({ error: "Title and body are required." });
  const result = db
    .prepare("INSERT INTO game_news (game_id, title, body, author_user_id) VALUES (?, ?, ?, ?)")
    .run(req.params.id, title, body, req.session.userId);
  logAction(req.session.userId, "game.news.create", "game", req.params.id, { title });
  res.json({ id: result.lastInsertRowid });
});

router.delete("/news/:newsId", requirePermission(PERMISSIONS.GAMES_MANAGE), (req, res) => {
  db.prepare("DELETE FROM game_news WHERE id = ?").run(req.params.newsId);
  logAction(req.session.userId, "game.news.delete", "game_news", req.params.newsId, null);
  res.json({ ok: true });
});

module.exports = router;
