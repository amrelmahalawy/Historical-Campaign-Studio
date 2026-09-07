const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { publicUser } = require("../lib/users");

const router = express.Router();

router.get("/", requirePermission(PERMISSIONS.USERS_MANAGE), (req, res) => {
  const ids = db.prepare("SELECT id FROM users ORDER BY created_at ASC").all().map((r) => r.id);
  res.json({ users: ids.map(publicUser) });
});

router.post("/:id/roles", requirePermission(PERMISSIONS.USERS_MANAGE), (req, res) => {
  const { roleId } = req.body || {};
  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(req.params.id);
  const role = db.prepare("SELECT id FROM roles WHERE id = ?").get(roleId);
  if (!user || !role) return res.status(404).json({ error: "User or role not found." });

  db.prepare("INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)").run(user.id, role.id);
  res.json({ ok: true, user: publicUser(user.id) });
});

router.delete("/:id/roles/:roleId", requirePermission(PERMISSIONS.USERS_MANAGE), (req, res) => {
  const user = db.prepare("SELECT id FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });

  db.prepare("DELETE FROM user_roles WHERE user_id = ? AND role_id = ?").run(req.params.id, req.params.roleId);
  res.json({ ok: true, user: publicUser(user.id) });
});

module.exports = router;
