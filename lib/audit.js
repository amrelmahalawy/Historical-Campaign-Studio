const db = require("../db");

function logAction(actorUserId, action, targetType, targetId, details) {
  try {
    db.prepare(
      "INSERT INTO audit_log (actor_user_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)"
    ).run(actorUserId || null, action, targetType || null, targetId ? String(targetId) : null, details ? JSON.stringify(details) : null);
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

module.exports = { logAction };
