function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

let viewerUser = null;

async function render() {
  const root = document.getElementById("unit-root");
  const match = window.location.pathname.match(/^\/factions\/([^/]+)/);
  const slug = match ? match[1] : null;
  if (!slug) {
    root.innerHTML = `<div class="empty-state">No faction specified.</div>`;
    return;
  }

  const res = await fetch(`/api/org-units/by-slug/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">That faction/unit doesn't exist.</div>`;
    return;
  }
  const { unit, breadcrumb } = await res.json();
  document.title = `${unit.name} — Historical Campaign Studio`;

  const formsRes = await fetch("/api/applications/forms");
  const { forms } = await formsRes.json();
  const tiedForms = forms.filter((f) => f.org_unit_id === unit.id && f.status === "open");

  const canManage = viewerUser && (viewerUser.permissions.includes("*") || viewerUser.permissions.includes("org.manage"));

  root.innerHTML = `
    <div class="org-breadcrumb">
      <a href="/factions">Factions</a>
      ${breadcrumb.map((b) => `<span>/</span><a href="/factions/${b.slug}">${escapeHTML(b.name)}</a>`).join("")}
    </div>

    <div class="card org-card" style="border-left-color:${escapeHTML(unit.bannerColor)};padding:24px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;">
        <div>
          <p class="unit-type">${escapeHTML(unit.unitType)}</p>
          <h1 style="font-size:1.9rem;color:var(--teal-800);margin-top:6px;">${escapeHTML(unit.name)}</h1>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${unit.robloxGroupUrl ? `<a href="${escapeHTML(unit.robloxGroupUrl)}" target="_blank" rel="noreferrer" class="btn btn-outline btn-sm">Roblox group</a>` : ""}
          ${canManage ? `<a href="/dashboard#org-units" class="btn btn-muted btn-sm">Manage in dashboard</a>` : ""}
        </div>
      </div>
      <p style="margin-top:14px;color:var(--ink);">${escapeHTML(unit.description || "No description yet.")}</p>
      <p style="margin-top:10px;font-size:0.8rem;color:var(--muted);">${unit.memberCount} member${unit.memberCount === 1 ? "" : "s"}</p>
    </div>

    ${
      tiedForms.length > 0
        ? `<div class="card" style="margin-top:20px;padding:22px;border-left:3px solid var(--gold);">
            <h2 style="font-size:1.05rem;color:var(--teal-800);">Join ${escapeHTML(unit.name)}</h2>
            <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
              ${tiedForms.map((f) => `<a href="/apply/${f.id}" class="btn btn-gold">${escapeHTML(f.title)}</a>`).join("")}
            </div>
          </div>`
        : ""
    }

    <div class="card" style="margin-top:20px;padding:22px;">
      <h2 style="font-size:1.05rem;color:var(--teal-800);">Staff</h2>
      ${
        unit.staff.length === 0
          ? `<p style="font-size:0.85rem;color:var(--muted);margin-top:8px;">No staff assigned yet.</p>`
          : unit.staff
              .map(
                (s) => `
                <a href="/profile/${s.userId}" class="org-staff-row" style="text-decoration:none;color:inherit;">
                  ${s.avatarUrl ? `<img class="org-staff-avatar" src="${escapeHTML(s.avatarUrl)}" alt="" />` : `<div class="org-staff-avatar" style="display:flex;align-items:center;justify-content:center;font-size:0.7rem;color:var(--teal-700);">${escapeHTML(s.displayName.slice(0, 2).toUpperCase())}</div>`}
                  <span style="color:var(--teal-800);font-weight:600;">${escapeHTML(s.displayName)}</span>
                  <span class="tag">${escapeHTML(s.title)}</span>
                </a>`
              )
              .join("")
      }
    </div>

    ${
      unit.children.length > 0
        ? `<div style="margin-top:24px;">
            <h2 class="eyebrow">Sub-units</h2>
            <div class="grid grid-3" style="margin-top:14px;">
              ${unit.children
                .map(
                  (c) => `
                  <a href="/factions/${c.slug}" class="card org-card" style="border-left-color:${escapeHTML(c.bannerColor)};text-decoration:none;">
                    <p class="unit-type">${escapeHTML(c.unitType)}</p>
                    <h3 class="card-title">${escapeHTML(c.name)}</h3>
                  </a>`
                )
                .join("")}
            </div>
          </div>`
        : ""
    }
  `;
}

document.addEventListener("hcs:session", (e) => {
  viewerUser = e.detail.user;
  render();
});
