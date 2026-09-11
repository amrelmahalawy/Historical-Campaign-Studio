let orgCache = { units: [], manageableIds: [] };
let viewingUnitId = null;

function unitModalHTML(unit, allFlat) {
  const u = unit || { unit_type: "Division", position: 0, banner_color: "#1C4E5D" };
  return `
    <h3>${unit ? "Edit unit" : "New unit"}</h3>
    <form id="unit-form">
      <div class="modal-field"><label for="u-name">Name</label><input id="u-name" type="text" value="${unit ? escapeHTML(unit.name) : ""}" required /></div>
      <div class="modal-field"><label for="u-slug">Slug</label><input id="u-slug" type="text" value="${unit ? escapeHTML(unit.slug) : ""}" placeholder="e.g. 101st-airborne" required /></div>
      <div class="modal-field"><label for="u-type">Type label</label><input id="u-type" type="text" value="${escapeHTML(u.unit_type)}" placeholder="Faction, Nation, Division, Battalion…" /></div>
      ${
        !unit
          ? `<div class="modal-field"><label for="u-parent">Parent (optional — leave blank for top-level)</label>
              <select id="u-parent"><option value="">None (top-level)</option>${allFlat.map((f) => `<option value="${f.id}">${"— ".repeat(f.depth)}${escapeHTML(f.name)}</option>`).join("")}</select></div>`
          : ""
      }
      <div class="modal-field"><label for="u-description">Description</label><textarea id="u-description" rows="3">${unit ? escapeHTML(unit.description || "") : ""}</textarea></div>
      <div class="modal-field"><label for="u-roblox">Roblox group URL</label><input id="u-roblox" type="text" value="${unit ? escapeHTML(unit.roblox_group_url || "") : ""}" placeholder="https://www.roblox.com/groups/..." /></div>
      <div class="modal-field">
        <label for="u-color">Banner color</label>
        <div class="color-field">
          <input type="color" id="u-color" class="color-swatch" value="${u.banner_color}" />
          <input type="text" id="u-color-text" value="${u.banner_color}" style="flex:1;" />
        </div>
      </div>
      <div class="modal-field">
        <label for="u-position">Position</label>
        <div class="position-slider-row">
          <input type="range" id="u-position" min="0" max="255" value="${u.position}" />
          <span class="position-value" id="u-position-value">${u.position}</span>
        </div>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">${unit ? "Save changes" : "Create unit"}</button>
      </div>
    </form>
  `;
}

function wireUnitModal(unit) {
  document.getElementById("modal-cancel").addEventListener("click", closeModal);

  const colorPicker = document.getElementById("u-color");
  const colorText = document.getElementById("u-color-text");
  colorPicker.addEventListener("input", () => (colorText.value = colorPicker.value));
  colorText.addEventListener("input", () => {
    if (/^#[0-9a-fA-F]{6}$/.test(colorText.value)) colorPicker.value = colorText.value;
  });

  const posSlider = document.getElementById("u-position");
  const posValue = document.getElementById("u-position-value");
  posSlider.addEventListener("input", () => (posValue.textContent = posSlider.value));

  document.getElementById("unit-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const payload = {
      name: document.getElementById("u-name").value,
      slug: document.getElementById("u-slug").value,
      unitType: document.getElementById("u-type").value,
      description: document.getElementById("u-description").value,
      robloxGroupUrl: document.getElementById("u-roblox").value,
      bannerColor: colorText.value,
      position: Number(posSlider.value)
    };
    const parentSelect = document.getElementById("u-parent");
    if (parentSelect) payload.parentId = parentSelect.value ? Number(parentSelect.value) : null;

    const res = await fetch(unit ? `/api/org-units/${unit.id}` : "/api/org-units", {
      method: unit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      ev.target.querySelector(".error-text").textContent = data.error || "Something went wrong.";
      return;
    }
    closeModal();
    window.dashboardPanels["org-units"]();
  });
}

async function renderUnitDetail(unit) {
  const panel = document.querySelector('[data-panel="org-units"]');
  const allUsersRes = await fetch("/api/users");
  const { users } = await allUsersRes.json();

  panel.innerHTML = `
    <button class="eyebrow" id="back-to-units" style="background:none;border:none;cursor:pointer;text-decoration:underline;padding:0;">&larr; All units</button>
    <h2 style="margin-top:10px;">${escapeHTML(unit.name)} — staff & members</h2>

    <div class="card" style="padding:20px;margin-top:16px;">
      <h3 style="font-size:0.95rem;color:var(--teal-800);">Staff</h3>
      <div id="staff-list" style="margin-top:10px;">
        ${
          unit.staff.length === 0
            ? `<p style="font-size:0.85rem;color:var(--muted);">None yet.</p>`
            : unit.staff.map((s) => `<span class="tag" style="margin-right:6px;">${escapeHTML(s.displayName)} — ${escapeHTML(s.title)} <button data-remove-staff="${s.userId}" style="border:none;background:none;cursor:pointer;color:inherit;">×</button></span>`).join("")
        }
      </div>
      <form id="add-staff-form" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
        <select id="staff-user-select" style="width:auto;flex:1;min-width:160px;">${users.map((u) => `<option value="${u.id}">${escapeHTML(u.displayName)}</option>`).join("")}</select>
        <input type="text" id="staff-title" placeholder="Title (e.g. Commander)" style="width:auto;flex:1;min-width:140px;" />
        <button type="submit" class="btn btn-outline btn-sm">Add staff</button>
      </form>
    </div>

    <div class="card" style="padding:20px;margin-top:16px;">
      <h3 style="font-size:0.95rem;color:var(--teal-800);">Members (${unit.memberCount})</h3>
      <form id="add-member-form" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
        <select id="member-user-select" style="width:auto;flex:1;min-width:160px;">${users.map((u) => `<option value="${u.id}">${escapeHTML(u.displayName)}</option>`).join("")}</select>
        <input type="text" id="member-rank" placeholder="Rank (optional)" style="width:auto;flex:1;min-width:140px;" />
        <button type="submit" class="btn btn-outline btn-sm">Assign to unit</button>
      </form>
      <p style="font-size:0.78rem;color:var(--muted);margin-top:8px;">Assigning updates the member's profile and logs it to their org history.</p>
    </div>
  `;

  document.getElementById("back-to-units").addEventListener("click", () => {
    viewingUnitId = null;
    window.dashboardPanels["org-units"]();
  });

  panel.querySelectorAll("[data-remove-staff]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await fetch(`/api/org-units/${unit.id}/staff/${btn.dataset.removeStaff}`, { method: "DELETE" });
      const fresh = await (await fetch(`/api/org-units/by-slug/${unit.slug}`)).json();
      renderUnitDetail(fresh.unit);
    });
  });

  document.getElementById("add-staff-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    await fetch(`/api/org-units/${unit.id}/staff`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: Number(document.getElementById("staff-user-select").value),
        title: document.getElementById("staff-title").value || "Staff"
      })
    });
    const fresh = await (await fetch(`/api/org-units/by-slug/${unit.slug}`)).json();
    renderUnitDetail(fresh.unit);
  });

  document.getElementById("add-member-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    await fetch(`/api/org-units/${unit.id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: Number(document.getElementById("member-user-select").value),
        rankTitle: document.getElementById("member-rank").value || null
      })
    });
    const fresh = await (await fetch(`/api/org-units/by-slug/${unit.slug}`)).json();
    renderUnitDetail(fresh.unit);
  });
}

window.dashboardPanels["org-units"] = async function orgUnitsPanel() {
  const panel = document.querySelector('[data-panel="org-units"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/org-units/admin/all");
  orgCache = await res.json();

  if (viewingUnitId) {
    const unit = orgCache.units.find((u) => u.id === viewingUnitId);
    if (unit) return renderUnitDetail(unit);
    viewingUnitId = null;
  }

  // Build a depth-annotated flat list following parent chains, for both
  // display indentation and the "parent" picker in the create modal.
  const byParent = {};
  orgCache.units.forEach((u) => {
    const key = u.parentId || "root";
    byParent[key] = byParent[key] || [];
    byParent[key].push(u);
  });
  const flat = [];
  function walk(parentKey, depth) {
    (byParent[parentKey] || []).forEach((u) => {
      flat.push({ ...u, depth });
      walk(u.id, depth + 1);
    });
  }
  walk("root", 0);

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Factions</h2>
        <p>The faction → nation → division → battalion tree. Add as many levels as you want.</p>
      </div>
      <button class="btn btn-gold" id="new-unit-btn">+ New unit</button>
    </div>
    ${
      flat.length === 0
        ? `<div class="empty-state">Nothing here yet.</div>`
        : `<table class="data-table">
            <thead><tr><th>Name</th><th>Type</th><th>Members</th><th></th></tr></thead>
            <tbody>
              ${flat
                .map(
                  (u) => `
                  <tr>
                    <td>${"— ".repeat(u.depth)}${escapeHTML(u.name)}</td>
                    <td>${escapeHTML(u.unitType)}</td>
                    <td>${u.memberCount}</td>
                    <td class="row-actions">
                      ${u.canManage ? `<button class="btn btn-muted btn-sm" data-manage="${u.id}">Staff/Members</button>` : ""}
                      ${u.canManage ? `<button class="btn btn-muted btn-sm" data-edit="${u.id}">Edit</button>` : ""}
                      ${u.canManage ? `<button class="btn btn-danger btn-sm" data-delete="${u.id}">Delete</button>` : ""}
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>`
    }
  `;

  document.getElementById("new-unit-btn").addEventListener("click", () => {
    openModal(unitModalHTML(null, flat));
    wireUnitModal(null);
  });

  panel.querySelectorAll("[data-manage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewingUnitId = Number(btn.dataset.manage);
      window.dashboardPanels["org-units"]();
    });
  });

  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const unit = orgCache.units.find((u) => u.id === Number(btn.dataset.edit));
      openModal(unitModalHTML(unit, flat));
      wireUnitModal(unit);
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this unit and all its sub-units?")) return;
      await fetch(`/api/org-units/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels["org-units"]();
    });
  });
};
