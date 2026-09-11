function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

let allMembers = [];

function renderList(members) {
  const list = document.getElementById("players-list");
  if (members.length === 0) {
    list.innerHTML = `<div class="empty-state">No players match.</div>`;
    return;
  }
  list.innerHTML = members
    .map((m) => {
      const avatar = m.avatarUrl
        ? `<img class="post-avatar" src="${escapeHTML(m.avatarUrl)}" alt="" />`
        : `<div class="post-avatar-fallback">${escapeHTML(m.displayName.slice(0, 2).toUpperCase())}</div>`;
      const division = m.orgUnits && m.orgUnits[0] ? m.orgUnits[0].name : null;
      return `
        <a href="/profile/${m.id}" class="card member-card" style="text-decoration:none;">
          <div style="display:flex;align-items:center;gap:14px;">
            ${avatar}
            <div>
              <p style="font-weight:600;color:var(--teal-800);">${escapeHTML(m.displayName)} <span class="dispatch-code" style="color:var(--muted);">#${m.id}</span></p>
              <p style="font-size:0.8rem;color:var(--muted);margin-top:2px;">${division ? escapeHTML(division) : "No division"}</p>
            </div>
          </div>
          <div>${m.roles.map((r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};margin-left:6px;">${escapeHTML(r.name)}</span>`).join("")}</div>
        </a>`;
    })
    .join("");
}

async function init() {
  try {
    const res = await fetch("/api/members");
    const data = await res.json();
    allMembers = data.members;
    renderList(allMembers);
  } catch {
    document.getElementById("players-list").innerHTML = `<div class="empty-state">Couldn't load players.</div>`;
  }
}

document.getElementById("player-search").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  renderList(allMembers.filter((m) => m.displayName.toLowerCase().includes(q)));
});

init();
