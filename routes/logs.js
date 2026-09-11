const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { publicUser } = require("../lib/users");

const router = express.Router();

router.get("/", requirePermission(PERMISSIONS.LOGS_VIEW), (req, res) => {
  const { action, actorId, targetType, limit } = req.query;
  let sql = "SELECT * FROM audit_log WHERE 1=1";
  const params = [];
  if (action) {
    sql += " AND action LIKE ?";
    params.push(`%${action}%`);
  }
  if (actorId) {
    sql += " AND actor_user_id = ?";
    params.push(actorId);
  }
  if (targetType) {
    sql += " AND target_type = ?";
    params.push(targetType);
  }
  sql += " ORDER BY created_at DESC LIMIT ?";
  params.push(Math.min(Number(limit) || 100, 500));

  const rows = db.prepare(sql).all(...params);
  const actorCache = {};
  res.json({
    logs: rows.map((r) => {
      if (r.actor_user_id && !actorCache[r.actor_user_id]) {
        const u = db.prepare("SELECT display_name FROM users WHERE id = ?").get(r.actor_user_id);
        actorCache[r.actor_user_id] = u ? u.display_name : "Unknown";
      }
      return {
        id: r.id,
        actorId: r.actor_user_id,
        actorName: r.actor_user_id ? actorCache[r.actor_user_id] : "System",
        action: r.action,
        targetType: r.target_type,
        targetId: r.target_id,
        details: r.details ? JSON.parse(r.details) : null,
        createdAt: r.created_at
      };
    })
  });
});

module.exports = router;
