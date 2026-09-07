window.dashboardPanels.users = async function usersPanel() {
  const panel = document.querySelector('[data-panel="users"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const [usersRes, rolesRes] = await Promise.all([fetch("/api/users"), fetch("/api/roles")]);
  const { users } = await usersRes.json();
  const { roles } = await rolesRes.json();

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Members</h2>
        <p>Everyone who has signed in, and the roles they hold.</p>
      </div>
    </div>
    ${
      users.length === 0
        ? `<div class="empty-state">No members yet.</div>`
        : users
            .map((u) => {
              const roleChips = u.roles
                .map(
                  (r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};margin-right:4px;">
                    ${escapeHTML(r.name)}
                    <button data-remove-role="${u.id}:${r.id}" style="border:none;background:none;color:inherit;cursor:pointer;margin-left:4px;">×</button>
                  </span>`
                )
                .join("");

              const availableRoles = roles.filter((r) => !u.roles.some((ur) => ur.id === r.id));
              const roleOptions = availableRoles.map((r) => `<option value="${r.id}">${escapeHTML(r.name)}</option>`).join("");

              const accounts = u.linkedAccounts
                .map((a) => `<span style="font-size:0.78rem;color:var(--muted);margin-right:8px;">${a.provider}${a.label ? ` (${escapeHTML(a.label)})` : ""}</span>`)
                .join("");

              return `
                <div class="card" style="padding:18px 22px;margin-bottom:12px;">
                  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;align-items:center;">
                    <div>
                      <p style="font-weight:600;color:var(--teal-800);">${escapeHTML(u.displayName)} ${u.isOwner ? '<span class="tag" style="margin-left:6px;">Owner</span>' : ""}</p>
                      <p style="margin-top:4px;">${accounts || '<span style="font-size:0.78rem;color:var(--muted);">No linked accounts</span>'}</p>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px;">
                      ${
                        availableRoles.length
                          ? `<select data-role-select="${u.id}" style="width:auto;">
                              <option value="" disabled selected>Add role…</option>
                              ${roleOptions}
                            </select>
                            <button class="btn btn-outline btn-sm" data-add-role="${u.id}">Add</button>`
                          : ""
                      }
                    </div>
                  </div>
                  <div style="margin-top:10px;">${roleChips || '<span style="font-size:0.82rem;color:var(--muted);">No roles</span>'}</div>
                </div>`;
            })
            .join("")
    }
  `;

  panel.querySelectorAll("[data-add-role]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const userId = btn.dataset.addRole;
      const select = panel.querySelector(`[data-role-select="${userId}"]`);
      if (!select.value) return;
      await fetch(`/api/users/${userId}/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleId: Number(select.value) })
      });
      window.dashboardPanels.users();
    });
  });

  panel.querySelectorAll("[data-remove-role]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const [userId, roleId] = btn.dataset.removeRole.split(":");
      await fetch(`/api/users/${userId}/roles/${roleId}`, { method: "DELETE" });
      window.dashboardPanels.users();
    });
  });
};
