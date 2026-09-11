const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { logAction } = require("../lib/audit");

const router = express.Router();

function readAll() {
  const rows = db.prepare("SELECT key, value FROM site_settings").all();
  const settings = {};
  rows.forEach((r) => (settings[r.key] = r.value));
  return settings;
}

router.get("/", (req, res) => {
  res.json({ settings: readAll() });
});

router.put("/", requirePermission(PERMISSIONS.SETTINGS_MANAGE), (req, res) => {
  const updates = req.body || {};
  const upsert = db.prepare(
    `INSERT INTO site_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  );
  const tx = db.transaction(() => {
    for (const [key, value] of Object.entries(updates)) {
      upsert.run(key, typeof value === "string" ? value : JSON.stringify(value));
    }
  });
  tx();
  logAction(req.session.userId, "settings.update", "site_settings", null, { keys: Object.keys(updates) });
  res.json({ settings: readAll() });
});

module.exports = router;
