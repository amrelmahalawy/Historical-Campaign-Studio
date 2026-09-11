const express = require("express");
const db = require("../db");
const { requirePermission, requireOrgManage, requireLogin } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { manageableOrgUnitIds, userCanManageOrgUnit } = require("../lib/org-units");
const { logAction } = require("../lib/audit");
const { publicUser, userHasPermission } = require("../lib/users");

const router = express.Router();

function withStaffAndChildren(unit) {
  const staff = db
    .prepare(
      `SELECT ous.title, u.id, u.display_name, u.avatar_url
       FROM org_unit_staff ous JOIN users u ON u.id = ous.user_id
       WHERE ous.org_unit_id = ? ORDER BY ous.position ASC`
    )
    .all(unit.id)
    .map((s) => ({ userId: s.id, displayName: s.display_name, avatarUrl: s.avatar_url, title: s.title }));

  const children = db
    .prepare("SELECT * FROM org_units WHERE parent_id = ? ORDER BY position ASC, id ASC")
    .all(unit.id);

  const memberCount = db
    .prepare("SELECT COUNT(*) AS n FROM member_org_units WHERE org_unit_id = ?")
    .get(unit.id).n;

  return {
    id: unit.id,
    parentId: unit.parent_id,
    name: unit.name,
    slug: unit.slug,
    unitType: unit.unit_type,
    description: unit.description,
    robloxGroupUrl: unit.roblox_group_url,
    bannerColor: unit.banner_color,
    position: unit.position,
    staff,
    memberCount,
    children: children.map((c) => ({ id: c.id, name: c.name, slug: c.slug, unitType: c.unit_type, bannerColor: c.banner_color }))
  };
}

function breadcrumb(unit) {
  const chain = [];
  let current = unit;
  while (current) {
    chain.unshift({ id: current.id, name: current.name, slug: current.slug });
    current = current.parent_id ? db.prepare("SELECT * FROM org_units WHERE id = ?").get(current.parent_id) : null;
  }
  return chain;
}

router.get("/", (req, res) => {
  const roots = db.prepare("SELECT * FROM org_units WHERE parent_id IS NULL ORDER BY position ASC, id ASC").all();
  res.json({ units: roots.map(withStaffAndChildren) });
});

router.get("/by-slug/:slug", (req, res) => {
  const unit = db.prepare("SELECT * FROM org_units WHERE slug = ?").get(req.params.slug);
  if (!unit) return res.status(404).json({ error: "Not found." });
  res.json({ unit: withStaffAndChildren(unit), breadcrumb: breadcrumb(unit) });
});

router.get("/admin/all", requirePermission(PERMISSIONS.DASHBOARD_ACCESS), (req, res) => {
  const all = db.prepare("SELECT * FROM org_units ORDER BY position ASC, id ASC").all();
  const manageable = manageableOrgUnitIds(req.session.userId);
  res.json({
    units: all.map((u) => ({ ...withStaffAndChildren(u), canManage: manageable.includes(u.id) })),
    manageableIds: manageable
  });
});

router.post("/", requireLogin, (req, res) => {
  const { name, slug, unitType, description, robloxGroupUrl, bannerColor, parentId, position } = req.body || {};
  if (!name || !slug) return res.status(400).json({ error: "Name and slug are required." });

  const isOwner = db.prepare("SELECT is_owner FROM users WHERE id = ?").get(req.session.userId)?.is_owner;
  if (!isOwner) {
    if (parentId) {
      if (!userCanManageOrgUnit(req.session.userId, Number(parentId))) {
        return res.status(403).json({ error: "You don't have permission to add a unit here." });
      }
    } else if (!userHasPermission(req.session.userId, PERMISSIONS.ORG_MANAGE)) {
      return res.status(403).json({ error: "Only a global org.manage role can create a top-level unit." });
    }
  }

  try {
    const result = db
      .prepare(
        `INSERT INTO org_units (parent_id, name, slug, unit_type, description, roblox_group_url, banner_color, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        parentId || null,
        name,
        String(slug).trim().toLowerCase().replace(/\s+/g, "-"),
        unitType || "Division",
        description || null,
        robloxGroupUrl || null,
        bannerColor || "#1C4E5D",
        Number(position) || 0
      );
    logAction(req.session.userId, "orgunit.create", "org_unit", result.lastInsertRowid, { name });
    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message.includes("UNIQUE") ? "That slug is already used." : "Could not create." });
  }
});

router.put("/:id", requireOrgManage("id"), (req, res) => {
  const unit = db.prepare("SELECT * FROM org_units WHERE id = ?").get(req.params.id);
  if (!unit) return res.status(404).json({ error: "Not found." });
  const { name, slug, unitType, description, robloxGroupUrl, bannerColor, position } = req.body || {};

  db.prepare(
    `UPDATE org_units SET name = ?, slug = ?, unit_type = ?, description = ?, roblox_group_url = ?, banner_color = ?, position = ? WHERE id = ?`
  ).run(
    name || unit.name,
    slug ? String(slug).trim().toLowerCase().replace(/\s+/g, "-") : unit.slug,
    unitType || unit.unit_type,
    description !== undefined ? description : unit.description,
    robloxGroupUrl !== undefined ? robloxGroupUrl : unit.roblox_group_url,
    bannerColor || unit.banner_color,
    position !== undefined ? Number(position) : unit.position,
    req.params.id
  );
  logAction(req.session.userId, "orgunit.update", "org_unit", req.params.id, { name: name || unit.name });
  res.json({ ok: true });
});

router.delete("/:id", requireOrgManage("id"), (req, res) => {
  const unit = db.prepare("SELECT * FROM org_units WHERE id = ?").get(req.params.id);
  if (!unit) return res.status(404).json({ error: "Not found." });
  db.prepare("DELETE FROM org_units WHERE id = ?").run(req.params.id);
  logAction(req.session.userId, "orgunit.delete", "org_unit", req.params.id, { name: unit.name });
  res.json({ ok: true });
});

router.post("/:id/staff", requireOrgManage("id"), (req, res) => {
  const { userId, title } = req.body || {};
  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
  if (!user) return res.status(404).json({ error: "User not found." });
  db.prepare(
    `INSERT INTO org_unit_staff (org_unit_id, user_id, title) VALUES (?, ?, ?)
     ON CONFLICT(org_unit_id, user_id) DO UPDATE SET title = excluded.title`
  ).run(req.params.id, userId, title || "Staff");
  logAction(req.session.userId, "orgunit.staff.add", "org_unit", req.params.id, { userId, title });
  res.json({ ok: true });
});

router.delete("/:id/staff/:userId", requireOrgManage("id"), (req, res) => {
  db.prepare("DELETE FROM org_unit_staff WHERE org_unit_id = ? AND user_id = ?").run(req.params.id, req.params.userId);
  logAction(req.session.userId, "orgunit.staff.remove", "org_unit", req.params.id, { userId: req.params.userId });
  res.json({ ok: true });
});

// Assign / remove a member's current unit (their "division"). Recorded
// into member_org_history for the permanent audit trail.
router.post("/:id/members", requireOrgManage("id"), (req, res) => {
  const { userId, rankTitle } = req.body || {};
  const unit = db.prepare("SELECT * FROM org_units WHERE id = ?").get(req.params.id);
  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
  if (!unit || !user) return res.status(404).json({ error: "Unit or user not found." });

  db.prepare(
    `INSERT INTO member_org_units (user_id, org_unit_id, rank_title) VALUES (?, ?, ?)
     ON CONFLICT(user_id, org_unit_id) DO UPDATE SET rank_title = excluded.rank_title`
  ).run(userId, unit.id, rankTitle || null);

  db.prepare(
    `INSERT INTO member_org_history (user_id, org_unit_id, org_unit_name_snapshot, event_type, note, recorded_by)
     VALUES (?, ?, ?, 'joined', ?, ?)`
  ).run(userId, unit.id, unit.name, rankTitle ? `Assigned as ${rankTitle}` : null, req.session.userId);

  logAction(req.session.userId, "orgunit.member.add", "org_unit", unit.id, { userId, rankTitle });
  res.json({ ok: true, user: publicUser(userId) });
});

router.delete("/:id/members/:userId", requireOrgManage("id"), (req, res) => {
  const unit = db.prepare("SELECT * FROM org_units WHERE id = ?").get(req.params.id);
  if (!unit) return res.status(404).json({ error: "Not found." });

  db.prepare("DELETE FROM member_org_units WHERE org_unit_id = ? AND user_id = ?").run(req.params.id, req.params.userId);
  db.prepare(
    `INSERT INTO member_org_history (user_id, org_unit_id, org_unit_name_snapshot, event_type, recorded_by)
     VALUES (?, ?, ?, 'left', ?)`
  ).run(req.params.userId, unit.id, unit.name, req.session.userId);

  logAction(req.session.userId, "orgunit.member.remove", "org_unit", unit.id, { userId: req.params.userId });
  res.json({ ok: true, user: publicUser(req.params.userId) });
});

module.exports = router;
