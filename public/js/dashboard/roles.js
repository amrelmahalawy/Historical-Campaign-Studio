let rolesCache = { roles: [], allPermissions: [] };
let rolesOrgUnitsFlat = [];

async function loadOrgUnitsForScope() {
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
    rolesOrgUnitsFlat = flat;
  } catch {
    rolesOrgUnitsFlat = [];
  }
}

function roleModalHTML(role) {
  const perms = role ? role.permissions : [];
  const position = role ? role.position : 0;
  const color = role ? role.color : "#1C4E5D";
  return `
    <h3>${role ? "Edit role" : "New role"}</h3>
    <form id="role-form">
      <div class="modal-field">
        <label for="role-name">Name</label>
        <input id="role-name" name="name" type="text" value="${role ? escapeHTML(role.name) : ""}" required />
      </div>

      <div class="modal-field">
        <label for="role-color-text">Color</label>
        <div class="color-field">
          <input type="color" id="role-color" class="color-swatch" value="${color}" />
          <input type="text" id="role-color-text" value="${color}" style="flex:1;" />
        </div>
      </div>

      <div class="modal-field">
        <label for="role-position">Position (0\u2013255, higher shows first / outranks lower)</label>
        <div class="position-slider-row">
          <input type="range" id="role-position" min="0" max="255" value="${position}" />
          <span class="position-value" id="role-position-value">${position}</span>
        </div>
      </div>

      <div class="modal-field">
        <label>Permissions</label>
        <div class="permission-grid">
          ${rolesCache.allPermissions
            .map(
              (p) => `
              <label class="permission-item">
                <input type="checkbox" name="perm" value="${p.key}" ${perms.includes(p.key) ? "checked" : ""} data-perm-checkbox="${p.key}" />
                <span>${escapeHTML(p.label)}<br /><span style="color:var(--muted);font-family:var(--font-mono);font-size:0.72rem;">${p.key}</span></span>
              </label>`
            )
            .join("")}
        </div>
      </div>

      <div class="modal-field" id="scope-field" style="${perms.includes("org.manage") ? "" : "display:none;"}">
        <label for="role-scope">Limit "Manage factions" to one branch (optional)</label>
        <select id="role-scope">
          <option value="">Global — can manage every faction/nation/division</option>
          ${rolesOrgUnitsFlat
            .map(
              (u) =>
                `<option value="${u.id}" ${role && role.scope_org_unit_id === u.id ? "selected" : ""}>${"\u2014 ".repeat(u.depth)}${escapeHTML(u.name)}</option>`
            )
            .join("")}
        </select>
        <p style="font-size:0.75rem;color:var(--muted);margin-top:6px;">Members with this role can only manage this unit and anything under it.</p>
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

  const colorPicker = document.getElementById("role-color");
  const colorText = document.getElementById("role-color-text");
  colorPicker.addEventListener("input", () => (colorText.value = colorPicker.value));
  colorText.addEventListener("input", () => {
    if (/^#[0-9a-fA-F]{6}$/.test(colorText.value)) colorPicker.value = colorText.value;
  });

  const posSlider = document.getElementById("role-position");
  const posValue = document.getElementById("role-position-value");
  posSlider.addEventListener("input", () => (posValue.textContent = posSlider.value));

  const orgManageCheckbox = document.querySelector('[data-perm-checkbox="org.manage"]');
  if (orgManageCheckbox) {
    orgManageCheckbox.addEventListener("change", () => {
      document.getElementById("scope-field").style.display = orgManageCheckbox.checked ? "" : "none";
    });
  }

  const form = document.getElementById("role-form");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const permissions = fd.getAll("perm");
    const scopeSelect = document.getElementById("role-scope");
    const payload = {
      name: fd.get("name"),
      color: colorText.value,
      position: Number(posSlider.value),
      permissions,
      scopeOrgUnitId: scopeSelect && scopeSelect.value ? Number(scopeSelect.value) : null
    };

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
  await loadOrgUnitsForScope();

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
        : `<div class="grid grid-3">
            ${rolesCache.roles
              .map((r) => {
                const scopeUnit = rolesOrgUnitsFlat.find((u) => u.id === r.scope_org_unit_id);
                return `
                <div class="card" style="padding:18px;border-left:4px solid ${escapeHTML(r.color)};">
                  <span class="role-chip" style="color:${escapeHTML(r.color)};">${escapeHTML(r.name)}</span>
                  <p style="font-size:0.8rem;color:var(--muted);margin-top:10px;">${r.permissions.length} permission${r.permissions.length === 1 ? "" : "s"} · position ${r.position}</p>
                  ${scopeUnit ? `<p style="font-size:0.75rem;color:var(--muted);margin-top:4px;">Scoped to: ${escapeHTML(scopeUnit.name)}</p>` : ""}
                  <div style="margin-top:12px;display:flex;gap:8px;">
                    <button class="btn btn-muted btn-sm" data-edit="${r.id}">Edit</button>
                    ${r.name !== "Owner" ? `<button class="btn btn-danger btn-sm" data-delete="${r.id}">Delete</button>` : ""}
                  </div>
                </div>`;
              })
              .join("")}
          </div>`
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
