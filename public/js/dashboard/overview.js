async function safeFetchCount(url, extractor) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    return extractor(data);
  } catch {
    return null;
  }
}

window.dashboardPanels.overview = async function overview(user) {
  const panel = document.querySelector('[data-panel="overview"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const [users, tabs, announcements, categories] = await Promise.all([
    safeFetchCount("/api/users", (d) => d.users.length),
    safeFetchCount("/api/tabs/admin/all", (d) => d.tabs.length),
    safeFetchCount("/api/announcements", (d) => d.announcements.length),
    safeFetchCount("/api/forums/categories", (d) => d.categories.reduce((sum, c) => sum + c.threadCount, 0))
  ]);

  const cards = [
    { label: "Members", value: users },
    { label: "Site tabs", value: tabs },
    { label: "Announcements", value: announcements },
    { label: "Forum threads", value: categories }
  ].filter((c) => c.value !== null);

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Welcome back, ${escapeHTML(user.displayName)}.</h2>
        <p>${user.isOwner ? "You're the Owner — you have full access to everything." : "Here's what's happening across the site."}</p>
      </div>
    </div>
    <div class="stat-cards">
      ${cards
        .map(
          (c) => `<div class="card stat-card"><dt>${c.label}</dt><dd>${c.value}</dd></div>`
        )
        .join("")}
    </div>
    <div class="card" style="padding:20px 24px;">
      <h3 style="font-size:1rem;color:var(--teal-800);">Your roles</h3>
      <div style="margin-top:10px;">
        ${
          user.roles.length
            ? user.roles.map((r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};margin-right:6px;">${escapeHTML(r.name)}</span>`).join("")
            : `<span style="color:var(--muted);font-size:0.85rem;">${user.isOwner ? "Owner (all permissions)" : "No roles assigned"}</span>`
        }
      </div>
    </div>
  `;
};
