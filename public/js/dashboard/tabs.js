let tabsCache = { tabs: [], roles: [], forms: [], pages: [] };

function tabModalHTML(tab) {
  const t = tab || { type: "page", visibility: "members", position: 0 };
  return `
    <h3>${tab ? "Edit tab" : "New tab"}</h3>
    <form id="tab-form">
      <div class="modal-field">
        <label for="tab-label">Label</label>
        <input id="tab-label" name="label" type="text" value="${tab ? escapeHTML(tab.label) : ""}" required />
      </div>
      <div class="modal-field">
        <label for="tab-slug">Slug (used in the URL)</label>
        <input id="tab-slug" name="slug" type="text" value="${tab ? escapeHTML(tab.slug) : ""}" placeholder="e.g. rules" required />
      </div>
      <div class="modal-field">
        <label for="tab-icon">Icon (optional emoji)</label>
        <input id="tab-icon" name="icon" type="text" value="${tab && tab.icon ? escapeHTML(tab.icon) : ""}" placeholder="📌" />
      </div>
      <div class="modal-field">
        <label for="tab-type">Type</label>
        <select id="tab-type" name="type">
          <option value="page" ${t.type === "page" ? "selected" : ""}>Page (block-based content)</option>
          <option value="custom" ${t.type === "custom" ? "selected" : ""}>Custom content (raw HTML, legacy)</option>
          <option value="announcements" ${t.type === "announcements" ? "selected" : ""}>Announcements list</option>
          <option value="forum" ${t.type === "forum" ? "selected" : ""}>Forums (links to /forum)</option>
          <option value="applications" ${t.type === "applications" ? "selected" : ""}>Application form</option>
          <option value="org_units" ${t.type === "org_units" ? "selected" : ""}>Factions (links to /factions)</option>
          <option value="games" ${t.type === "games" ? "selected" : ""}>Games (links to /games)</option>
        </select>
      </div>
      <div class="modal-field" id="tab-page-field" style="${t.type === "page" ? "" : "display:none;"}">
        <label for="tab-page">Page</label>
        <select id="tab-page" name="pageId">
          <option value="">Choose a page… (or create one in the Pages panel)</option>
          ${tabsCache.pages
            .map(
              (p) =>
                `<option value="${p.id}" ${tab && tab.page_id === p.id ? "selected" : ""}>${escapeHTML(p.title)}</option>`
            )
            .join("")}
        </select>
      </div>
      <div class="modal-field" id="tab-content-field" style="${t.type === "custom" ? "" : "display:none;"}">
        <label for="tab-content">Content (HTML)</label>
        <textarea id="tab-content" name="content" rows="5" placeholder="<p>Whatever you want members to see.</p>">${tab && tab.content ? tab.content : ""}</textarea>
      </div>
      <div class="modal-field" id="tab-form-field" style="${t.type === "applications" ? "" : "display:none;"}">
        <label for="tab-form">Application form</label>
        <select id="tab-form" name="applicationFormId">
          <option value="">Choose a form…</option>
          ${tabsCache.forms
            .map(
              (f) =>
                `<option value="${f.id}" ${tab && tab.application_form_id === f.id ? "selected" : ""}>${escapeHTML(f.title)}</option>`
            )
            .join("")}
        </select>
      </div>
      <div class="modal-field">
        <label for="tab-visibility">Visible to</label>
        <select id="tab-visibility" name="visibility">
          <option value="public" ${t.visibility === "public" ? "selected" : ""}>Everyone, including signed-out visitors</option>
          <option value="members" ${t.visibility === "members" ? "selected" : ""}>Any signed-in member</option>
          <option value="role" ${t.visibility === "role" ? "selected" : ""}>Only a specific role</option>
        </select>
      </div>
      <div class="modal-field" id="tab-role-field" style="${t.visibility === "role" ? "" : "display:none;"}">
        <label for="tab-role">Required role</label>
        <select id="tab-role" name="requiredRoleId">
          ${tabsCache.roles
            .map(
              (r) =>
                `<option value="${r.id}" ${tab && tab.required_role_id === r.id ? "selected" : ""}>${escapeHTML(r.name)}</option>`
            )
            .join("")}
        </select>
      </div>
      <div class="modal-field">
        <label for="tab-position">Position (lower shows first)</label>
        <input id="tab-position" name="position" type="text" value="${tab ? tab.position : 0}" />
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">${tab ? "Save changes" : "Create tab"}</button>
      </div>
    </form>
  `;
}

function wireTabModal(tab) {
  document.getElementById("modal-cancel").addEventListener("click", closeModal);

  const typeSelect = document.getElementById("tab-type");
  typeSelect.addEventListener("change", () => {
    document.getElementById("tab-content-field").style.display = typeSelect.value === "custom" ? "" : "none";
    document.getElementById("tab-form-field").style.display = typeSelect.value === "applications" ? "" : "none";
    document.getElementById("tab-page-field").style.display = typeSelect.value === "page" ? "" : "none";
  });

  const visSelect = document.getElementById("tab-visibility");
  visSelect.addEventListener("change", () => {
    document.getElementById("tab-role-field").style.display = visSelect.value === "role" ? "" : "none";
  });

  const form = document.getElementById("tab-form");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const payload = {
      label: fd.get("label"),
      slug: fd.get("slug"),
      icon: fd.get("icon") || null,
      type: fd.get("type"),
      content: fd.get("content") || null,
      applicationFormId: fd.get("applicationFormId") ? Number(fd.get("applicationFormId")) : null,
      pageId: fd.get("pageId") ? Number(fd.get("pageId")) : null,
      visibility: fd.get("visibility"),
      requiredRoleId: fd.get("requiredRoleId") ? Number(fd.get("requiredRoleId")) : null,
      position: Number(fd.get("position")) || 0
    };

    const res = await fetch(tab ? `/api/tabs/${tab.id}` : "/api/tabs", {
      method: tab ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      form.querySelector(".error-text").textContent = data.error || "Something went wrong.";
      return;
    }
    closeModal();
    window.dashboardPanels.tabs();
  });
}

window.dashboardPanels.tabs = async function tabsPanel() {
  const panel = document.querySelector('[data-panel="tabs"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/tabs/admin/all");
  tabsCache = await res.json();

  const visibilityLabel = { public: "Everyone", members: "Members", role: "Role-gated" };

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Site tabs</h2>
        <p>Controls what shows up in the site navigation, and who can see it.</p>
      </div>
      <button class="btn btn-gold" id="new-tab-btn">+ New tab</button>
    </div>
    ${
      tabsCache.tabs.length === 0
        ? `<div class="empty-state">No tabs yet.</div>`
        : `<table class="data-table">
            <thead><tr><th>Label</th><th>Type</th><th>Visible to</th><th>Position</th><th></th></tr></thead>
            <tbody>
              ${tabsCache.tabs
                .map(
                  (t) => `
                  <tr>
                    <td>${t.icon ? `${t.icon} ` : ""}${escapeHTML(t.label)}<br/><span style="font-size:0.72rem;font-family:var(--font-mono);color:var(--muted);">/${escapeHTML(t.slug)}</span></td>
                    <td>${t.type}</td>
                    <td>${visibilityLabel[t.visibility]}</td>
                    <td>${t.position}</td>
                    <td class="row-actions">
                      <button class="btn btn-muted btn-sm" data-edit="${t.id}">Edit</button>
                      <button class="btn btn-danger btn-sm" data-delete="${t.id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>`
    }
  `;

  document.getElementById("new-tab-btn").addEventListener("click", () => {
    openModal(tabModalHTML(null));
    wireTabModal(null);
  });

  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = tabsCache.tabs.find((t) => String(t.id) === btn.dataset.edit);
      openModal(tabModalHTML(tab));
      wireTabModal(tab);
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this tab?")) return;
      await fetch(`/api/tabs/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels.tabs();
    });
  });
};
