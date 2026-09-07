const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { publicUser } = require("../lib/users");

const router = express.Router();

function withAuthor(a) {
  const author = a.author_user_id ? publicUser(a.author_user_id) : null;
  return {
    id: a.id,
    title: a.title,
    body: a.body,
    pinned: !!a.pinned,
    createdAt: a.created_at,
    author: author ? { displayName: author.displayName, avatarUrl: author.avatarUrl } : null
  };
}

// Public (visibility is enforced at the tab level, not here).
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM announcements ORDER BY pinned DESC, created_at DESC").all();
  res.json({ announcements: rows.map(withAuthor) });
});

router.post("/", requirePermission(PERMISSIONS.ANNOUNCEMENTS_MANAGE), (req, res) => {
  const { title, body, pinned } = req.body || {};
  if (!title || !body) return res.status(400).json({ error: "Title and body are required." });

  const result = db
    .prepare("INSERT INTO announcements (title, body, pinned, author_user_id) VALUES (?, ?, ?, ?)")
    .run(title, body, pinned ? 1 : 0, req.session.userId);
  res.json({ id: result.lastInsertRowid });
});

router.put("/:id", requirePermission(PERMISSIONS.ANNOUNCEMENTS_MANAGE), (req, res) => {
  const row = db.prepare("SELECT * FROM announcements WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Not found." });
  const { title, body, pinned } = req.body || {};
  db.prepare("UPDATE announcements SET title = ?, body = ?, pinned = ? WHERE id = ?").run(
    title || row.title,
    body || row.body,
    pinned !== undefined ? (pinned ? 1 : 0) : row.pinned,
    req.params.id
  );
  res.json({ ok: true });
});

router.delete("/:id", requirePermission(PERMISSIONS.ANNOUNCEMENTS_MANAGE), (req, res) => {
  db.prepare("DELETE FROM announcements WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
