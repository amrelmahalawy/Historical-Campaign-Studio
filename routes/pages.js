const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { logAction } = require("../lib/audit");
const { getUserRoles } = require("../lib/users");

const router = express.Router();

function canSeePage(page, req) {
  if (page.visibility === "public") return true;
  if (!req.session.userId) return false;
  if (page.visibility === "members") return true;
  if (page.visibility === "role") {
    const user = db.prepare("SELECT is_owner FROM users WHERE id = ?").get(req.session.userId);
    if (user && user.is_owner) return true;
    return getUserRoles(req.session.userId).some((r) => r.id === page.required_role_id);
  }
  return false;
}

function withBlocks(page) {
  const blocks = db
    .prepare("SELECT * FROM page_blocks WHERE page_id = ? ORDER BY position ASC, id ASC")
    .all(page.id)
    .map((b) => ({ id: b.id, type: b.type, content: JSON.parse(b.content), position: b.position }));
  return { ...page, blocks };
}

router.get("/home", (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE is_home = 1").get();
  if (!page) return res.status(404).json({ error: "No home page set." });
  res.json({ page: withBlocks(page) });
});

router.get("/by-slug/:slug", (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE slug = ?").get(req.params.slug);
  if (!page || !canSeePage(page, req)) return res.status(404).json({ error: "Page not found." });
  res.json({ page: withBlocks(page) });
});

router.get("/by-id/:id", (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE id = ?").get(req.params.id);
  if (!page || !canSeePage(page, req)) return res.status(404).json({ error: "Page not found." });
  res.json({ page: withBlocks(page) });
});

router.get("/admin/all", requirePermission(PERMISSIONS.PAGES_MANAGE), (req, res) => {
  const pages = db.prepare("SELECT * FROM pages ORDER BY position ASC, id ASC").all();
  const roles = db.prepare("SELECT id, name, color FROM roles ORDER BY position DESC").all();
  res.json({ pages, roles });
});

router.get("/admin/:id", requirePermission(PERMISSIONS.PAGES_MANAGE), (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE id = ?").get(req.params.id);
  if (!page) return res.status(404).json({ error: "Page not found." });
  res.json({ page: withBlocks(page) });
});

router.post("/", requirePermission(PERMISSIONS.PAGES_MANAGE), (req, res) => {
  const { slug, title, parentId, visibility, requiredRoleId, position } = req.body || {};
  if (!slug || !title) return res.status(400).json({ error: "Slug and title are required." });
  try {
    const result = db
      .prepare(
        `INSERT INTO pages (parent_id, slug, title, visibility, required_role_id, position)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        parentId || null,
        String(slug).trim().toLowerCase().replace(/\s+/g, "-"),
        title,
        visibility || "public",
        requiredRoleId || null,
        Number(position) || 0
      );
    logAction(req.session.userId, "page.create", "page", result.lastInsertRowid, { title });
    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message.includes("UNIQUE") ? "That slug is already used." : "Could not create page." });
  }
});

router.put("/:id", requirePermission(PERMISSIONS.PAGES_MANAGE), (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE id = ?").get(req.params.id);
  if (!page) return res.status(404).json({ error: "Page not found." });
  const { slug, title, parentId, visibility, requiredRoleId, position } = req.body || {};

  db.prepare(
    `UPDATE pages SET slug = ?, title = ?, parent_id = ?, visibility = ?, required_role_id = ?, position = ? WHERE id = ?`
  ).run(
    slug ? String(slug).trim().toLowerCase().replace(/\s+/g, "-") : page.slug,
    title || page.title,
    parentId !== undefined ? parentId : page.parent_id,
    visibility || page.visibility,
    requiredRoleId !== undefined ? requiredRoleId : page.required_role_id,
    position !== undefined ? Number(position) : page.position,
    req.params.id
  );
  logAction(req.session.userId, "page.update", "page", req.params.id, { title });
  res.json({ ok: true });
});

router.delete("/:id", requirePermission(PERMISSIONS.PAGES_MANAGE), (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE id = ?").get(req.params.id);
  if (!page) return res.status(404).json({ error: "Page not found." });
  if (page.is_home) return res.status(400).json({ error: "Can't delete the Home page — edit it instead." });
  db.prepare("DELETE FROM pages WHERE id = ?").run(req.params.id);
  logAction(req.session.userId, "page.delete", "page", req.params.id, { title: page.title });
  res.json({ ok: true });
});

// Replace all blocks for a page in one shot — simplest way to save a
// reordered/edited block list from the dashboard's page editor.
router.put("/:id/blocks", requirePermission(PERMISSIONS.PAGES_MANAGE), (req, res) => {
  const page = db.prepare("SELECT * FROM pages WHERE id = ?").get(req.params.id);
  if (!page) return res.status(404).json({ error: "Page not found." });
  const { blocks } = req.body || {};
  if (!Array.isArray(blocks)) return res.status(400).json({ error: "blocks must be an array." });

  const tx = db.transaction(() => {
    db.prepare("DELETE FROM page_blocks WHERE page_id = ?").run(page.id);
    const insert = db.prepare("INSERT INTO page_blocks (page_id, type, content, position) VALUES (?, ?, ?, ?)");
    blocks.forEach((b, i) => insert.run(page.id, b.type, JSON.stringify(b.content || {}), i));
  });
  tx();
  logAction(req.session.userId, "page.blocks.save", "page", page.id, { blockCount: blocks.length });
  res.json({ ok: true });
});

module.exports = router;
