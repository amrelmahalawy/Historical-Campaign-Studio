const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS, ALL_PERMISSIONS, PERMISSION_LABELS } = require("../lib/permissions");
const { logAction } = require("../lib/audit");

const router = express.Router();

router.get("/", requirePermission(PERMISSIONS.DASHBOARD_ACCESS), (req, res) => {
  const roles = db.prepare("SELECT * FROM roles ORDER BY position DESC, id ASC").all();
  res.json({
    roles: roles.map((r) => ({ ...r, permissions: JSON.parse(r.permissions) })),
    allPermissions: ALL_PERMISSIONS.map((key) => ({ key, label: PERMISSION_LABELS[key] }))
  });
});

router.post("/", requirePermission(PERMISSIONS.ROLES_MANAGE), (req, res) => {
  const { name, color, permissions, position, scopeOrgUnitId } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: "Role name is required." });
  }
  const validPerms = Array.isArray(permissions) ? permissions.filter((p) => ALL_PERMISSIONS.includes(p)) : [];

  const result = db
    .prepare("INSERT INTO roles (name, color, permissions, position, scope_org_unit_id) VALUES (?, ?, ?, ?, ?)")
    .run(String(name).trim(), color || "#1C4E5D", JSON.stringify(validPerms), Number(position) || 0, scopeOrgUnitId || null);

  logAction(req.session.userId, "role.create", "role", result.lastInsertRowid, { name });
  res.json({ id: result.lastInsertRowid });
});

router.put("/:id", requirePermission(PERMISSIONS.ROLES_MANAGE), (req, res) => {
  const role = db.prepare("SELECT * FROM roles WHERE id = ?").get(req.params.id);
  if (!role) return res.status(404).json({ error: "Role not found." });

  const { name, color, permissions, position, scopeOrgUnitId } = req.body || {};
  const validPerms = Array.isArray(permissions)
    ? permissions.filter((p) => ALL_PERMISSIONS.includes(p))
    : JSON.parse(role.permissions);

  db.prepare(
    "UPDATE roles SET name = ?, color = ?, permissions = ?, position = ?, scope_org_unit_id = ? WHERE id = ?"
  ).run(
    name ? String(name).trim() : role.name,
    color || role.color,
    JSON.stringify(validPerms),
    position !== undefined ? Number(position) : role.position,
    scopeOrgUnitId !== undefined ? scopeOrgUnitId : role.scope_org_unit_id,
    req.params.id
  );
  logAction(req.session.userId, "role.update", "role", req.params.id, { name: name || role.name });
  res.json({ ok: true });
});

router.delete("/:id", requirePermission(PERMISSIONS.ROLES_MANAGE), (req, res) => {
  const role = db.prepare("SELECT * FROM roles WHERE id = ?").get(req.params.id);
  if (!role) return res.status(404).json({ error: "Role not found." });
  if (role.name === "Owner") {
    return res.status(400).json({ error: "The Owner role can't be deleted." });
  }
  db.prepare("DELETE FROM roles WHERE id = ?").run(req.params.id);
  logAction(req.session.userId, "role.delete", "role", req.params.id, { name: role.name });
  res.json({ ok: true });
});

module.exports = router;
