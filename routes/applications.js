const express = require("express");
const db = require("../db");
const { requirePermission, requireLogin } = require("../middleware/auth");
const { PERMISSIONS } = require("../lib/permissions");
const { publicUser } = require("../lib/users");
const { logAction } = require("../lib/audit");
const { notify } = require("../lib/notifications");

const router = express.Router();

function parseForm(f) {
  return { ...f, fields: JSON.parse(f.fields || "[]") };
}

router.get("/forms", (req, res) => {
  const rows = db.prepare("SELECT * FROM application_forms ORDER BY created_at DESC").all();
  res.json({ forms: rows.map(parseForm) });
});

router.get("/forms/:id", (req, res) => {
  const form = db.prepare("SELECT * FROM application_forms WHERE id = ?").get(req.params.id);
  if (!form) return res.status(404).json({ error: "Form not found." });
  res.json({ form: parseForm(form) });
});

router.post("/forms", requirePermission(PERMISSIONS.APPLICATIONS_MANAGE), (req, res) => {
  const { title, description, fields, status, orgUnitId } = req.body || {};
  if (!title || !Array.isArray(fields) || fields.length === 0) {
    return res.status(400).json({ error: "Title and at least one field are required." });
  }
  const result = db
    .prepare(
      "INSERT INTO application_forms (title, description, fields, status, created_by, org_unit_id) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(title, description || null, JSON.stringify(fields), status === "closed" ? "closed" : "open", req.session.userId, orgUnitId || null);
  logAction(req.session.userId, "application_form.create", "application_form", result.lastInsertRowid, { title });
  res.json({ id: result.lastInsertRowid });
});

router.put("/forms/:id", requirePermission(PERMISSIONS.APPLICATIONS_MANAGE), (req, res) => {
  const form = db.prepare("SELECT * FROM application_forms WHERE id = ?").get(req.params.id);
  if (!form) return res.status(404).json({ error: "Form not found." });
  const { title, description, fields, status, orgUnitId } = req.body || {};
  db.prepare(
    "UPDATE application_forms SET title = ?, description = ?, fields = ?, status = ?, org_unit_id = ? WHERE id = ?"
  ).run(
    title || form.title,
    description !== undefined ? description : form.description,
    Array.isArray(fields) ? JSON.stringify(fields) : form.fields,
    status === "open" || status === "closed" ? status : form.status,
    orgUnitId !== undefined ? orgUnitId : form.org_unit_id,
    req.params.id
  );
  logAction(req.session.userId, "application_form.update", "application_form", req.params.id, { title: title || form.title });
  res.json({ ok: true });
});

router.delete("/forms/:id", requirePermission(PERMISSIONS.APPLICATIONS_MANAGE), (req, res) => {
  db.prepare("DELETE FROM application_forms WHERE id = ?").run(req.params.id);
  logAction(req.session.userId, "application_form.delete", "application_form", req.params.id, null);
  res.json({ ok: true });
});

// Applying requires being signed in with Discord — no anonymous submissions.
router.post("/forms/:id/submit", requireLogin, async (req, res) => {
  const form = db.prepare("SELECT * FROM application_forms WHERE id = ?").get(req.params.id);
  if (!form) return res.status(404).json({ error: "Form not found." });
  if (form.status !== "open") return res.status(400).json({ error: "This form is closed." });

  const { answers } = req.body || {};
  const fields = JSON.parse(form.fields || "[]");
  if (!answers || fields.some((f) => !answers[f.name] || !String(answers[f.name]).trim())) {
    return res.status(400).json({ error: "Every field is required." });
  }

  const result = db
    .prepare("INSERT INTO application_submissions (form_id, user_id, answers) VALUES (?, ?, ?)")
    .run(form.id, req.session.userId, JSON.stringify(answers));

  logAction(req.session.userId, "application.submit", "application_form", form.id, { submissionId: result.lastInsertRowid });

  const webhookUrl = process.env.APPLICATIONS_WEBHOOK_URL;
  if (webhookUrl) {
    const submittedAs = publicUser(req.session.userId).displayName;
    const embed = {
      title: `New submission: ${form.title}`,
      color: 0xddc312,
      fields: [
        ...Object.entries(answers).map(([name, value]) => ({
          name,
          value: String(value).slice(0, 1000),
          inline: false
        })),
        { name: "Submitted as", value: submittedAs, inline: false }
      ],
      timestamp: new Date().toISOString()
    };
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] })
    }).catch((err) => console.error("Applications webhook failed:", err));
  }

  res.json({ ok: true, id: result.lastInsertRowid });
});

router.get("/forms/:id/submissions", requirePermission(PERMISSIONS.APPLICATIONS_REVIEW), (req, res) => {
  const rows = db
    .prepare("SELECT * FROM application_submissions WHERE form_id = ? ORDER BY created_at DESC")
    .all(req.params.id);
  res.json({
    submissions: rows.map((s) => ({
      id: s.id,
      answers: JSON.parse(s.answers),
      status: s.status,
      createdAt: s.created_at,
      reviewedAt: s.reviewed_at,
      applicant: s.user_id ? publicUser(s.user_id) : null,
      reviewer: s.reviewer_id ? publicUser(s.reviewer_id) : null
    }))
  });
});

router.put("/submissions/:id", requirePermission(PERMISSIONS.APPLICATIONS_REVIEW), (req, res) => {
  const submission = db.prepare("SELECT * FROM application_submissions WHERE id = ?").get(req.params.id);
  if (!submission) return res.status(404).json({ error: "Submission not found." });
  const { status } = req.body || {};
  if (!["pending", "accepted", "rejected"].includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }
  db.prepare(
    "UPDATE application_submissions SET status = ?, reviewer_id = ?, reviewed_at = datetime('now') WHERE id = ?"
  ).run(status, req.session.userId, req.params.id);

  logAction(req.session.userId, "application.review", "application_submission", req.params.id, { status });

  if (submission.user_id && (status === "accepted" || status === "rejected")) {
    const form = db.prepare("SELECT title FROM application_forms WHERE id = ?").get(submission.form_id);
    notify(
      submission.user_id,
      "application_status",
      status === "accepted" ? `Application accepted: ${form?.title || "your application"}` : `Application decision: ${form?.title || "your application"}`,
      status === "accepted" ? "Congratulations — you got in." : "This one wasn't a match this time.",
      null
    );
  }

  res.json({ ok: true });
});

module.exports = router;
