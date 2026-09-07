let rolesCache = { roles: [], allPermissions: [] };

function roleModalHTML(role) {
  const perms = role ? role.permissions : [];
  return `
    <h3>${role ? "Edit role" : "New role"}</h3>
    <form id="role-form">
      <div class="modal-field">
        <label for="role-name">Name</label>
        <input id="role-name" name="name" type="text" value="${role ? escapeHTML(role.name) : ""}" required />
      </div>
      <div class="modal-field">
        <label for="role-color">Color</label>
        <input id="role-color" name="color" type="text" value="${role ? role.color : "#1C4E5D"}" placeholder="#1C4E5D" />
      </div>
      <div class="modal-field">
        <label for="role-position">Position (higher shows first)</label>
        <input id="role-position" name="position" type="text" value="${role ? role.position : 0}" />
      </div>
      <div class="modal-field">
        <label>Permissions</label>
        <div class="permission-grid">
          ${rolesCache.allPermissions
            .map(
              (p) => `
              <label class="permission-item">
                <input type="checkbox" name="perm" value="${p.key}" ${perms.includes(p.key) ? "checked" : ""} />
                <span>${escapeHTML(p.label)}<br /><span style="color:var(--muted);font-family:var(--font-mono);font-size:0.72rem;">${p.key}</span></span>
              </label>`
            )
            .join("")}
        </div>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">${role ? "Save changes" : "Create role"}</button>
      </div>
    </form>
  `;
}

function wireRoleModal(role) {
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
  const form = document.getElementById("role-form");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const permissions = fd.getAll("perm");
    const payload = { name: fd.get("name"), color: fd.get("color"), position: Number(fd.get("position")) || 0, permissions };

    const res = await fetch(role ? `/api/roles/${role.id}` : "/api/roles", {
      method: role ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      form.querySelector(".error-text").textContent = data.error || "Something went wrong.";
      return;
    }
    closeModal();
    window.dashboardPanels.roles(window.currentDashUser);
  });
}

window.dashboardPanels.roles = async function rolesPanel() {
  const panel = document.querySelector('[data-panel="roles"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/roles");
  rolesCache = await res.json();

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Roles</h2>
        <p>Custom roles with their own permission sets, assigned to members from the Members panel.</p>
      </div>
      <button class="btn btn-gold" id="new-role-btn">+ New role</button>
    </div>
    ${
      rolesCache.roles.length === 0
        ? `<div class="empty-state">No roles yet.</div>`
        : `<table class="data-table">
            <thead><tr><th>Role</th><th>Permissions</th><th>Position</th><th></th></tr></thead>
            <tbody>
              ${rolesCache.roles
                .map(
                  (r) => `
                  <tr>
                    <td><span class="role-chip" style="color:${escapeHTML(r.color)};">${escapeHTML(r.name)}</span></td>
                    <td>${r.permissions.length} permission${r.permissions.length === 1 ? "" : "s"}</td>
                    <td>${r.position}</td>
                    <td class="row-actions">
                      <button class="btn btn-muted btn-sm" data-edit="${r.id}">Edit</button>
                      ${r.name !== "Owner" ? `<button class="btn btn-danger btn-sm" data-delete="${r.id}">Delete</button>` : ""}
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>`
    }
  `;

  document.getElementById("new-role-btn").addEventListener("click", () => {
    openModal(roleModalHTML(null));
    wireRoleModal(null);
  });

  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = rolesCache.roles.find((r) => String(r.id) === btn.dataset.edit);
      openModal(roleModalHTML(role));
      wireRoleModal(role);
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this role? Members holding it will lose its permissions.")) return;
      const res2 = await fetch(`/api/roles/${btn.dataset.delete}`, { method: "DELETE" });
      const data = await res2.json();
      if (!res2.ok) return alert(data.error || "Could not delete role.");
      window.dashboardPanels.roles();
    });
  });
};
