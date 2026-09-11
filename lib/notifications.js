const db = require("../db");

function notify(userId, type, title, body, link) {
  if (!userId) return;
  try {
    db.prepare(
      "INSERT INTO notifications (user_id, type, title, body, link) VALUES (?, ?, ?, ?, ?)"
    ).run(userId, type, title, body || null, link || null);
  } catch (err) {
    console.error("Failed to create notification:", err);
  }
}

module.exports = { notify };
