window.dashboardPanels.logs = async function logsPanel() {
  const panel = document.querySelector('[data-panel="logs"]');
  panel.innerHTML = `
    <div class="dash-section-head">
      <div><h2>Audit log</h2><p>Every significant action taken across the site.</p></div>
    </div>
    <div class="log-filters">
      <input type="text" id="log-filter-action" placeholder="Filter by action (e.g. role, orgunit)" />
      <select id="log-filter-target">
        <option value="">All target types</option>
        <option value="user">user</option>
        <option value="role">role</option>
        <option value="org_unit">org_unit</option>
        <option value="page">page</option>
        <option value="application_form">application_form</option>
        <option value="application_submission">application_submission</option>
        <option value="game">game</option>
        <option value="linked_account">linked_account</option>
      </select>
      <button class="btn btn-outline btn-sm" id="log-refresh">Filter</button>
    </div>
    <div id="log-table-wrap"><p class="eyebrow">Loading…</p></div>
  `;

  async function load() {
    const params = new URLSearchParams();
    const action = document.getElementById("log-filter-action").value;
    const targetType = document.getElementById("log-filter-target").value;
    if (action) params.set("action", action);
    if (targetType) params.set("targetType", targetType);

    const res = await fetch(`/api/logs?${params.toString()}`);
    const { logs } = await res.json();
    const wrap = document.getElementById("log-table-wrap");
    wrap.innerHTML = logs.length
      ? `<table class="data-table">
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Target</th></tr></thead>
          <tbody>
            ${logs
              .map(
                (l) => `
                <tr>
                  <td style="font-size:0.78rem;">${new Date(l.createdAt).toLocaleString()}</td>
                  <td>${escapeHTML(l.actorName)}</td>
                  <td style="font-family:var(--font-mono);font-size:0.78rem;">${escapeHTML(l.action)}</td>
                  <td style="font-size:0.8rem;color:var(--muted);">${l.targetType ? `${escapeHTML(l.targetType)} #${escapeHTML(l.targetId || "")}` : ""}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      : `<div class="empty-state">No matching log entries.</div>`;
  }

  document.getElementById("log-refresh").addEventListener("click", load);
  load();
};
