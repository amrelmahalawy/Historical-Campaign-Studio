const express = require("express");
const db = require("../db");
const { requirePermission } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { publicUser, userHasPermission, getMemberWarnings, getMemberOrgHistory } = require("../lib/users");
const { logAction } = require("../lib/audit");
const { notify } = require("../lib/notifications");

const router = express.Router();

// Public: browse everyone who's ever signed in (id, name, avatar, roles,
// current division). Individual profiles are public the same way a forum
// profile page is — warnings are the only part kept staff-only.
router.get("/", (req, res) => {
  const ids = db.prepare("SELECT id FROM users ORDER BY id ASC").all().map((r) => r.id);
  res.json({ members: ids.map(publicUser) });
});

router.get("/:id", (req, res) => {
  const user = publicUser(req.params.id);
  if (!user) return res.status(404).json({ error: "Member not found." });

  const canSeeCareer = req.session.userId && userHasPermission(req.session.userId, PERMISSIONS.CAREER_MANAGE);
  res.json({
    member: user,
    warnings: canSeeCareer ? getMemberWarnings(user.id) : undefined,
    orgHistory: canSeeCareer ? getMemberOrgHistory(user.id) : undefined
  });
});

// --- Medal catalog -------------------------------------------------

router.get("/medals/catalog", (req, res) => {
  res.json({ medals: db.prepare("SELECT * FROM medals ORDER BY id ASC").all() });
});

router.post("/medals/catalog", requirePermission(PERMISSIONS.CAREER_MANAGE), (req, res) => {
  const { name, description, icon, color } = req.body || {};
  if (!name) return res.status(400).json({ error: "Name is required." });
  const result = db
    .prepare("INSERT INTO medals (name, description, icon, color) VALUES (?, ?, ?, ?)")
    .run(name, description || null, icon || "\u2b50", color || "#DDC312");
  logAction(req.session.userId, "medal.create", "medal", result.lastInsertRowid, { name });
  res.json({ id: result.lastInsertRowid });
});

router.delete("/medals/catalog/:id", requirePermission(PERMISSIONS.CAREER_MANAGE), (req, res) => {
  db.prepare("DELETE FROM medals WHERE id = ?").run(req.params.id);
  logAction(req.session.userId, "medal.delete", "medal", req.params.id, null);
  res.json({ ok: true });
});

// --- Per-member career actions --------------------------------------

router.post("/:id/warnings", requirePermission(PERMISSIONS.CAREER_MANAGE), (req, res) => {
  const { reason } = req.body || {};
  if (!reason) return res.status(400).json({ error: "A reason is required." });
  const result = db
    .prepare("INSERT INTO member_warnings (user_id, reason, issued_by) VALUES (?, ?, ?)")
    .run(req.params.id, reason, req.session.userId);
  logAction(req.session.userId, "member.warn", "user", req.params.id, { reason });
  notify(Number(req.params.id), "warning", "You've received a warning", reason, `/profile/${req.params.id}`);
  res.json({ id: result.lastInsertRowid });
});

router.delete("/:id/warnings/:warningId", requirePermission(PERMISSIONS.CAREER_MANAGE), (req, res) => {
  db.prepare("DELETE FROM member_warnings WHERE id = ? AND user_id = ?").run(req.params.warningId, req.params.id);
  logAction(req.session.userId, "member.warn.remove", "user", req.params.id, { warningId: req.params.warningId });
  res.json({ ok: true });
});

router.post("/:id/medals", requirePermission(PERMISSIONS.CAREER_MANAGE), (req, res) => {
  const { medalId, note } = req.body || {};
  const medal = db.prepare("SELECT * FROM medals WHERE id = ?").get(medalId);
  if (!medal) return res.status(404).json({ error: "Medal not found." });
  const result = db
    .prepare("INSERT INTO member_medals (user_id, medal_id, note, awarded_by) VALUES (?, ?, ?, ?)")
    .run(req.params.id, medalId, note || null, req.session.userId);
  logAction(req.session.userId, "member.medal.award", "user", req.params.id, { medal: medal.name });
  notify(Number(req.params.id), "medal", `You were awarded: ${medal.name}`, note || null, `/profile/${req.params.id}`);
  res.json({ id: result.lastInsertRowid });
});

router.delete("/:id/medals/:memberMedalId", requirePermission(PERMISSIONS.CAREER_MANAGE), (req, res) => {
  db.prepare("DELETE FROM member_medals WHERE id = ? AND user_id = ?").run(req.params.memberMedalId, req.params.id);
  logAction(req.session.userId, "member.medal.remove", "user", req.params.id, { memberMedalId: req.params.memberMedalId });
  res.json({ ok: true });
});

module.exports = router;
