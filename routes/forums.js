const express = require("express");
const db = require("../db");
const { requireLogin, requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { publicUser, userHasPermission } = require("../lib/users");

const router = express.Router();

function authorSummary(userId) {
  if (!userId) return null;
  const u = publicUser(userId);
  return u ? { id: u.id, displayName: u.displayName, avatarUrl: u.avatarUrl, roles: u.roles } : null;
}

router.get("/categories", (req, res) => {
  const categories = db.prepare("SELECT * FROM forum_categories ORDER BY position ASC, id ASC").all();
  const withCounts = categories.map((c) => {
    const threadCount = db
      .prepare("SELECT COUNT(*) AS n FROM forum_threads WHERE category_id = ?")
      .get(c.id).n;
    return { ...c, threadCount };
  });
  res.json({ categories: withCounts });
});

router.post("/categories", requirePermission(PERMISSIONS.FORUMS_MANAGE), (req, res) => {
  const { name, description, position } = req.body || {};
  if (!name) return res.status(400).json({ error: "Category name is required." });
  const result = db
    .prepare("INSERT INTO forum_categories (name, description, position) VALUES (?, ?, ?)")
    .run(name, description || null, Number(position) || 0);
  res.json({ id: result.lastInsertRowid });
});

router.delete("/categories/:id", requirePermission(PERMISSIONS.FORUMS_MANAGE), (req, res) => {
  db.prepare("DELETE FROM forum_categories WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

router.get("/categories/:id/threads", (req, res) => {
  const threads = db
    .prepare(
      `SELECT ft.*, (SELECT COUNT(*) FROM forum_posts WHERE thread_id = ft.id) AS postCount
       FROM forum_threads ft WHERE category_id = ? ORDER BY pinned DESC, created_at DESC`
    )
    .all(req.params.id);
  res.json({
    threads: threads.map((t) => ({
      id: t.id,
      title: t.title,
      pinned: !!t.pinned,
      locked: !!t.locked,
      createdAt: t.created_at,
      postCount: t.postCount,
      tags: JSON.parse(t.tags || "[]"),
      author: authorSummary(t.author_user_id)
    }))
  });
});

router.post("/categories/:id/threads", requireLogin, (req, res) => {
  const category = db.prepare("SELECT id FROM forum_categories WHERE id = ?").get(req.params.id);
  if (!category) return res.status(404).json({ error: "Category not found." });

  const { title, body, tags } = req.body || {};
  if (!title || !body) return res.status(400).json({ error: "Title and a first post are required." });
  const cleanTags = Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6) : [];

  const threadResult = db
    .prepare("INSERT INTO forum_threads (category_id, title, author_user_id, tags) VALUES (?, ?, ?, ?)")
    .run(category.id, title, req.session.userId, JSON.stringify(cleanTags));
  db.prepare("INSERT INTO forum_posts (thread_id, author_user_id, body) VALUES (?, ?, ?)").run(
    threadResult.lastInsertRowid,
    req.session.userId,
    body
  );
  res.json({ id: threadResult.lastInsertRowid });
});

router.get("/threads/:id", (req, res) => {
  const thread = db.prepare("SELECT * FROM forum_threads WHERE id = ?").get(req.params.id);
  if (!thread) return res.status(404).json({ error: "Thread not found." });
  const posts = db
    .prepare("SELECT * FROM forum_posts WHERE thread_id = ? ORDER BY created_at ASC")
    .all(req.params.id);

  res.json({
    thread: {
      id: thread.id,
      categoryId: thread.category_id,
      title: thread.title,
      pinned: !!thread.pinned,
      locked: !!thread.locked,
      createdAt: thread.created_at,
      tags: JSON.parse(thread.tags || "[]"),
      author: authorSummary(thread.author_user_id)
    },
    posts: posts.map((p) => ({
      id: p.id,
      body: p.body,
      createdAt: p.created_at,
      author: authorSummary(p.author_user_id)
    }))
  });
});

router.post("/threads/:id/posts", requireLogin, (req, res) => {
  const thread = db.prepare("SELECT * FROM forum_threads WHERE id = ?").get(req.params.id);
  if (!thread) return res.status(404).json({ error: "Thread not found." });
  if (thread.locked && !userHasPermission(req.session.userId, PERMISSIONS.FORUMS_MANAGE)) {
    return res.status(403).json({ error: "This thread is locked." });
  }
  const { body } = req.body || {};
  if (!body || !body.trim()) return res.status(400).json({ error: "Reply can't be empty." });

  const result = db
    .prepare("INSERT INTO forum_posts (thread_id, author_user_id, body) VALUES (?, ?, ?)")
    .run(thread.id, req.session.userId, body.trim());
  res.json({ id: result.lastInsertRowid });
});

router.put("/threads/:id", requirePermission(PERMISSIONS.FORUMS_MANAGE), (req, res) => {
  const thread = db.prepare("SELECT * FROM forum_threads WHERE id = ?").get(req.params.id);
  if (!thread) return res.status(404).json({ error: "Thread not found." });
  const { pinned, locked } = req.body || {};
  db.prepare("UPDATE forum_threads SET pinned = ?, locked = ? WHERE id = ?").run(
    pinned !== undefined ? (pinned ? 1 : 0) : thread.pinned,
    locked !== undefined ? (locked ? 1 : 0) : thread.locked,
    req.params.id
  );
  res.json({ ok: true });
});

router.delete("/threads/:id", requirePermission(PERMISSIONS.FORUMS_MANAGE), (req, res) => {
  db.prepare("DELETE FROM forum_threads WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

router.delete("/posts/:id", requireLogin, (req, res) => {
  const post = db.prepare("SELECT * FROM forum_posts WHERE id = ?").get(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found." });
  const canModerate = userHasPermission(req.session.userId, PERMISSIONS.FORUMS_MANAGE);
  if (post.author_user_id !== req.session.userId && !canModerate) {
    return res.status(403).json({ error: "You can only delete your own posts." });
  }
  db.prepare("DELETE FROM forum_posts WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
