const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { getUserRoles } = require("../lib/users");

const router = express.Router();

function canSeeTab(tab, req) {
  if (tab.visibility === "public") return true;
  if (!req.session.userId) return false;
  if (tab.visibility === "members") return true;
  if (tab.visibility === "role") {
    const user = db.prepare("SELECT is_owner FROM users WHERE id = ?").get(req.session.userId);
    if (user && user.is_owner) return true;
    const roleIds = getUserRoles(req.session.userId).map((r) => r.id);
    return roleIds.includes(tab.required_role_id);
  }
  return false;
}

// Public: tabs visible to the current (possibly signed-out) visitor, for nav.
router.get("/", (req, res) => {
  const tabs = db.prepare("SELECT * FROM tabs ORDER BY position ASC, id ASC").all();
  res.json({ tabs: tabs.filter((t) => canSeeTab(t, req)) });
});

// Public: a single tab's content, if the visitor is allowed to see it.
router.get("/:slug", (req, res) => {
  const tab = db.prepare("SELECT * FROM tabs WHERE slug = ?").get(req.params.slug);
  if (!tab || !canSeeTab(tab, req)) {
    return res.status(404).json({ error: "Tab not found." });
  }
  res.json({ tab });
});

// Admin: every tab regardless of visibility, plus role list for the editor.
router.get("/admin/all", requirePermission(PERMISSIONS.TABS_MANAGE), (req, res) => {
  const tabs = db.prepare("SELECT * FROM tabs ORDER BY position ASC, id ASC").all();
  const roles = db.prepare("SELECT id, name, color FROM roles ORDER BY position DESC").all();
  const forms = db.prepare("SELECT id, title FROM application_forms ORDER BY created_at DESC").all();
  const pages = db.prepare("SELECT id, title, slug FROM pages WHERE is_home = 0 ORDER BY title ASC").all();
  res.json({ tabs, roles, forms, pages });
});

router.post("/", requirePermission(PERMISSIONS.TABS_MANAGE), (req, res) => {
  const { slug, label, icon, type, content, visibility, requiredRoleId, applicationFormId, pageId, position } =
    req.body || {};
  if (!slug || !label || !type) {
    return res.status(400).json({ error: "Slug, label, and type are required." });
  }
  try {
    const result = db
      .prepare(
        `INSERT INTO tabs (slug, label, icon, type, content, application_form_id, page_id, visibility, required_role_id, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        String(slug).trim().toLowerCase().replace(/\s+/g, "-"),
        label,
        icon || null,
        type,
        content || null,
        applicationFormId || null,
        pageId || null,
        visibility || "members",
        requiredRoleId || null,
        Number(position) || 0
      );
    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message.includes("UNIQUE") ? "That slug is already used." : "Could not create tab." });
  }
});

router.put("/:id", requirePermission(PERMISSIONS.TABS_MANAGE), (req, res) => {
  const tab = db.prepare("SELECT * FROM tabs WHERE id = ?").get(req.params.id);
  if (!tab) return res.status(404).json({ error: "Tab not found." });

  const { slug, label, icon, type, content, visibility, requiredRoleId, applicationFormId, pageId, position } =
    req.body || {};

  db.prepare(
    `UPDATE tabs SET slug = ?, label = ?, icon = ?, type = ?, content = ?, application_form_id = ?, page_id = ?,
     visibility = ?, required_role_id = ?, position = ? WHERE id = ?`
  ).run(
    slug ? String(slug).trim().toLowerCase().replace(/\s+/g, "-") : tab.slug,
    label || tab.label,
    icon !== undefined ? icon : tab.icon,
    type || tab.type,
    content !== undefined ? content : tab.content,
    applicationFormId !== undefined ? applicationFormId : tab.application_form_id,
    pageId !== undefined ? pageId : tab.page_id,
    visibility || tab.visibility,
    requiredRoleId !== undefined ? requiredRoleId : tab.required_role_id,
    position !== undefined ? Number(position) : tab.position,
    req.params.id
  );
  res.json({ ok: true });
});

router.delete("/:id", requirePermission(PERMISSIONS.TABS_MANAGE), (req, res) => {
  db.prepare("DELETE FROM tabs WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
