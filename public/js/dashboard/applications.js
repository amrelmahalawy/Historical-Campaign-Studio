let appFormsCache = [];
let viewingFormId = null;
let appFormOrgUnitsFlat = [];

async function loadOrgUnitsForForms() {
  try {
    const res = await fetch("/api/org-units/admin/all");
    const data = await res.json();
    const byParent = {};
    data.units.forEach((u) => {
      const key = u.parentId || "root";
      byParent[key] = byParent[key] || [];
      byParent[key].push(u);
    });
    const flat = [];
    function walk(key, depth) {
      (byParent[key] || []).forEach((u) => {
        flat.push({ ...u, depth });
        walk(u.id, depth + 1);
      });
    }
    walk("root", 0);
    appFormOrgUnitsFlat = flat;
  } catch {
    appFormOrgUnitsFlat = [];
  }
}

function fieldRowHTML(field, idx) {
  const f = field || { name: "", label: "", type: "text", options: [] };
  return `
    <div class="card" style="padding:14px;margin-top:10px;" data-field-row="${idx}">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field"><label>Field name (no spaces)</label><input type="text" data-field-name value="${escapeHTML(f.name)}" required /></div>
        <div class="field"><label>Question shown to applicant</label><input type="text" data-field-label value="${escapeHTML(f.label)}" required /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
        <div class="field">
          <label>Answer type</label>
          <select data-field-type>
            <option value="text" ${f.type === "text" ? "selected" : ""}>Short text</option>
            <option value="textarea" ${f.type === "textarea" ? "selected" : ""}>Long text</option>
            <option value="select" ${f.type === "select" ? "selected" : ""}>Dropdown</option>
          </select>
        </div>
        <div class="field" data-options-field style="${f.type === "select" ? "" : "display:none;"}">
          <label>Options (comma separated)</label>
          <input type="text" data-field-options value="${escapeHTML((f.options || []).join(", "))}" />
        </div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" style="margin-top:10px;" data-remove-field>Remove field</button>
    </div>
  `;
}

function wireFieldRow(row) {
  const typeSelect = row.querySelector("[data-field-type]");
  const optionsField = row.querySelector("[data-options-field]");
  typeSelect.addEventListener("change", () => {
    optionsField.style.display = typeSelect.value === "select" ? "" : "none";
  });
  row.querySelector("[data-remove-field]").addEventListener("click", () => row.remove());
}

function readFieldsFromForm(container) {
  return [...container.querySelectorAll("[data-field-row]")].map((row) => ({
    name: row.querySelector("[data-field-name]").value.trim(),
    label: row.querySelector("[data-field-label]").value.trim(),
    type: row.querySelector("[data-field-type]").value,
    options:
      row.querySelector("[data-field-type]").value === "select"
        ? row
            .querySelector("[data-field-options]")
            .value.split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : []
  }));
}

function formModalHTML(form) {
  const fields = form ? form.fields : [{ name: "Name", label: "Your name", type: "text" }];
  return `
    <h3>${form ? "Edit form" : "New application form"}</h3>
    <form id="appform-form">
      <div class="modal-field">
        <label for="af-title">Title</label>
        <input id="af-title" name="title" type="text" value="${form ? escapeHTML(form.title) : ""}" required />
      </div>
      <div class="modal-field">
        <label for="af-description">Description</label>
        <textarea id="af-description" name="description" rows="2">${form && form.description ? escapeHTML(form.description) : ""}</textarea>
      </div>
      <div class="modal-field checkbox-row">
        <input id="af-open" type="checkbox" ${!form || form.status === "open" ? "checked" : ""} />
        <label for="af-open" style="margin:0;">Open for submissions</label>
      </div>
      <div class="modal-field">
        <label for="af-org-unit">Tied to a faction/division (optional)</label>
        <select id="af-org-unit">
          <option value="">Not tied to a specific unit</option>
          ${appFormOrgUnitsFlat
            .map(
              (u) =>
                `<option value="${u.id}" ${form && form.org_unit_id === u.id ? "selected" : ""}>${"\u2014 ".repeat(u.depth)}${escapeHTML(u.name)}</option>`
            )
            .join("")}
        </select>
      </div>
      <div class="modal-field">
        <label>Fields</label>
        <div id="fields-container">
          ${fields.map((f, i) => fieldRowHTML(f, i)).join("")}
        </div>
        <button type="button" class="btn btn-muted btn-sm" id="add-field-btn" style="margin-top:10px;">+ Add field</button>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">${form ? "Save changes" : "Create form"}</button>
      </div>
    </form>
  `;
}

function wireFormModal(form) {
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
  const container = document.getElementById("fields-container");
  container.querySelectorAll("[data-field-row]").forEach(wireFieldRow);

  let fieldIdx = container.children.length;
  document.getElementById("add-field-btn").addEventListener("click", () => {
    const div = document.createElement("div");
    div.innerHTML = fieldRowHTML(null, fieldIdx++);
    const row = div.firstElementChild;
    container.appendChild(row);
    wireFieldRow(row);
  });

  const modalForm = document.getElementById("appform-form");
  modalForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const fields = readFieldsFromForm(container);
    if (fields.length === 0 || fields.some((f) => !f.name || !f.label)) {
      modalForm.querySelector(".error-text").textContent = "Every field needs a name and a question.";
      return;
    }
    const payload = {
      title: document.getElementById("af-title").value,
      description: document.getElementById("af-description").value,
      status: document.getElementById("af-open").checked ? "open" : "closed",
      orgUnitId: document.getElementById("af-org-unit").value ? Number(document.getElementById("af-org-unit").value) : null,
      fields
    };

    const res = await fetch(form ? `/api/applications/forms/${form.id}` : "/api/applications/forms", {
      method: form ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      modalForm.querySelector(".error-text").textContent = data.error || "Something went wrong.";
      return;
    }
    closeModal();
    window.dashboardPanels.applications();
  });
}

async function renderSubmissions(panel, form) {
  const canReview = window.currentDashUser.permissions.includes("*") || window.currentDashUser.permissions.includes("applications.review");
  if (!canReview) {
    panel.innerHTML = `<div class="empty-state">You can manage forms but don't have permission to review submissions.</div>`;
    return;
  }
  const res = await fetch(`/api/applications/forms/${form.id}/submissions`);
  const { submissions } = await res.json();

  panel.innerHTML = `
    <button class="eyebrow" id="back-to-forms" style="background:none;border:none;cursor:pointer;text-decoration:underline;padding:0;">&larr; All forms</button>
    <h2 style="margin-top:10px;">${escapeHTML(form.title)} — submissions</h2>
    ${
      submissions.length === 0
        ? `<div class="empty-state" style="margin-top:20px;">No submissions yet.</div>`
        : submissions
            .map(
              (s) => `
              <div class="card" style="padding:18px 22px;margin-top:14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                  <p style="font-weight:600;color:var(--teal-800);">${s.applicant ? escapeHTML(s.applicant.displayName) : "Not signed in"}</p>
                  <span class="status-pill status-${s.status}">${s.status}</span>
                </div>
                <div style="margin-top:10px;display:grid;gap:6px;">
                  ${Object.entries(s.answers)
                    .map(
                      ([k, v]) =>
                        `<p style="font-size:0.85rem;"><span style="color:var(--muted);">${escapeHTML(k)}:</span> ${escapeHTML(v)}</p>`
                    )
                    .join("")}
                </div>
                <div style="margin-top:14px;display:flex;gap:8px;">
                  <button class="btn btn-outline btn-sm" data-status="${s.id}:accepted">Accept</button>
                  <button class="btn btn-muted btn-sm" data-status="${s.id}:pending">Pending</button>
                  <button class="btn btn-danger btn-sm" data-status="${s.id}:rejected">Reject</button>
                </div>
              </div>`
            )
            .join("")
    }
  `;

  document.getElementById("back-to-forms").addEventListener("click", () => {
    viewingFormId = null;
    window.dashboardPanels.applications();
  });

  panel.querySelectorAll("[data-status]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const [id, status] = btn.dataset.status.split(":");
      await fetch(`/api/applications/submissions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      renderSubmissions(panel, form);
    });
  });
}

window.dashboardPanels.applications = async function applicationsPanel() {
  const panel = document.querySelector('[data-panel="applications"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/applications/forms");
  const data = await res.json();
  appFormsCache = data.forms;

  if (viewingFormId) {
    const form = appFormsCache.find((f) => f.id === viewingFormId);
    if (form) return renderSubmissions(panel, form);
    viewingFormId = null;
  }

  const canManage = window.currentDashUser.permissions.includes("*") || window.currentDashUser.permissions.includes("applications.manage");

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Applications</h2>
        <p>Build hiring or division sign-up forms, then attach them to a tab from Site tabs.</p>
      </div>
      ${canManage ? `<button class="btn btn-gold" id="new-form-btn">+ New form</button>` : ""}
    </div>
    ${
      appFormsCache.length === 0
        ? `<div class="empty-state">No forms yet.</div>`
        : `<table class="data-table">
            <thead><tr><th>Title</th><th>Status</th><th>Fields</th><th></th></tr></thead>
            <tbody>
              ${appFormsCache
                .map(
                  (f) => `
                  <tr>
                    <td>${escapeHTML(f.title)}</td>
                    <td><span class="status-pill status-${f.status}">${f.status}</span></td>
                    <td>${f.fields.length}</td>
                    <td class="row-actions">
                      <button class="btn btn-muted btn-sm" data-view="${f.id}">Submissions</button>
                      ${canManage ? `<button class="btn btn-muted btn-sm" data-edit="${f.id}">Edit</button>` : ""}
                      ${canManage ? `<button class="btn btn-danger btn-sm" data-delete="${f.id}">Delete</button>` : ""}
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
          <p style="font-size:0.78rem;color:var(--muted);margin-top:12px;">
            Tip: create a tab of type "Application form" under Site tabs and point it at one of these to put it on the site.
          </p>`
    }
  `;

  const newBtn = document.getElementById("new-form-btn");
  if (newBtn) {
    newBtn.addEventListener("click", async () => {
      await loadOrgUnitsForForms();
      openModal(formModalHTML(null));
      wireFormModal(null);
    });
  }

  panel.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewingFormId = Number(btn.dataset.view);
      window.dashboardPanels.applications();
    });
  });

  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const form = appFormsCache.find((f) => f.id === Number(btn.dataset.edit));
      await loadOrgUnitsForForms();
      openModal(formModalHTML(form));
      wireFormModal(form);
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this form and all its submissions?")) return;
      await fetch(`/api/applications/forms/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels.applications();
    });
  });
};
