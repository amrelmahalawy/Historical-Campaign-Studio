function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

let viewerUser = null;
let medalCatalog = [];

function providerIcon(p) {
  return { discord: "🎮", google: "✉️", roblox: "🧱" }[p] || "🔗";
}

async function loadMedalCatalog() {
  try {
    const res = await fetch("/api/members/medals/catalog");
    const data = await res.json();
    medalCatalog = data.medals;
  } catch {
    medalCatalog = [];
  }
}

function canManageCareer() {
  return viewerUser && (viewerUser.permissions.includes("*") || viewerUser.permissions.includes("career.manage"));
}

async function render() {
  const root = document.getElementById("profile-root");
  const idMatch = window.location.pathname.match(/^\/profile\/(\d+)/);
  const id = idMatch ? idMatch[1] : null;
  if (!id) {
    root.innerHTML = `<div class="empty-state">No profile specified.</div>`;
    return;
  }

  const res = await fetch(`/api/members/${id}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">That profile doesn't exist.</div>`;
    return;
  }
  const { member, warnings, orgHistory } = await res.json();
  document.title = `${member.displayName} — Historical Campaign Studio`;

  const discordAcct = member.linkedAccounts.find((a) => a.provider === "discord");
  const robloxAcct = member.linkedAccounts.find((a) => a.provider === "roblox");

  const avatar = member.avatarUrl
    ? `<img class="profile-avatar" src="${escapeHTML(member.avatarUrl)}" alt="" />`
    : `<div class="profile-avatar-fallback">${escapeHTML(member.displayName.slice(0, 2).toUpperCase())}</div>`;

  root.innerHTML = `
    <div class="profile-header">
      ${avatar}
      <div>
        <p class="dispatch-code eyebrow">Operative #${member.id}</p>
        <h1 style="font-size:2rem;color:var(--teal-800);">${escapeHTML(member.displayName)}${member.isOwner ? ' <span class="tag">Owner</span>' : ""}</h1>
        <p style="font-size:0.82rem;color:var(--muted);margin-top:4px;">Joined ${new Date(member.joinedAt).toLocaleDateString()}</p>
        <div style="margin-top:8px;">
          ${member.roles.map((r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};margin-right:6px;">${escapeHTML(r.name)}</span>`).join("")}
        </div>
      </div>
    </div>

    <div style="margin-top:16px;display:flex;gap:16px;flex-wrap:wrap;font-size:0.85rem;color:var(--muted);">
      ${discordAcct ? `<span>${providerIcon("discord")} ${escapeHTML(discordAcct.username || "")}</span>` : ""}
      ${robloxAcct ? `<span>${providerIcon("roblox")} ${escapeHTML(robloxAcct.username || "")}</span>` : ""}
    </div>

    <div class="card" style="margin-top:28px;padding:22px;">
      <h2 style="font-size:1.05rem;color:var(--teal-800);">Service record</h2>
      ${
        member.orgUnits.length === 0
          ? `<p style="font-size:0.85rem;color:var(--muted);margin-top:8px;">Not currently assigned to any division.</p>`
          : `<div class="rows" style="margin-top:12px;">
              ${member.orgUnits
                .map(
                  (o) => `
                  <div class="row">
                    <div>
                      <h3><a href="/factions/${o.slug}" style="color:var(--teal-800);">${escapeHTML(o.name)}</a></h3>
                      <p>${escapeHTML(o.unitType)}${o.rankTitle ? ` — ${escapeHTML(o.rankTitle)}` : ""}</p>
                    </div>
                    <span class="tag">Since ${new Date(o.joinedAt).toLocaleDateString()}</span>
                  </div>`
                )
                .join("")}
            </div>`
      }
    </div>

    <div class="card" style="margin-top:20px;padding:22px;">
      <h2 style="font-size:1.05rem;color:var(--teal-800);">Combat record</h2>
      <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:14px;gap:10px;">
        <div class="stat-pill"><dd>${member.stats.kills}</dd><dt>Kills</dt></div>
        <div class="stat-pill"><dd>${member.stats.deaths}</dd><dt>Deaths</dt></div>
        <div class="stat-pill"><dd>${member.stats.assists}</dd><dt>Assists</dt></div>
        <div class="stat-pill"><dd>${member.stats.wins}</dd><dt>Wins</dt></div>
        <div class="stat-pill"><dd>${member.stats.losses}</dd><dt>Losses</dt></div>
        <div class="stat-pill"><dd>${Math.round(member.stats.playtimeMinutes / 60)}h</dd><dt>Playtime</dt></div>
      </div>
      ${member.stats.updatedAt ? `<p style="font-size:0.75rem;color:var(--muted);margin-top:12px;">Last synced ${new Date(member.stats.updatedAt).toLocaleString()}</p>` : `<p style="font-size:0.75rem;color:var(--muted);margin-top:12px;">No stats reported from the game yet.</p>`}
    </div>

    <div class="card" style="margin-top:20px;padding:22px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2 style="font-size:1.05rem;color:var(--teal-800);">Medals</h2>
        ${canManageCareer() ? `<button class="btn btn-outline btn-sm" id="award-medal-btn">+ Award medal</button>` : ""}
      </div>
      <div style="margin-top:12px;" id="medals-list">
        ${
          member.medals.length === 0
            ? `<p style="font-size:0.85rem;color:var(--muted);">None yet.</p>`
            : member.medals
                .map(
                  (m) => `
                  <span class="medal-badge" style="border-color:${escapeHTML(m.color)};color:${escapeHTML(m.color)};" title="${escapeHTML(m.description || "")}">
                    ${m.icon || "⭐"} ${escapeHTML(m.name)}
                  </span>`
                )
                .join("")
        }
      </div>
    </div>

    ${canManageCareer() ? renderStaffPanel(member, warnings || [], orgHistory || []) : ""}
  `;

  if (canManageCareer()) wireStaffPanel(member);
}

function renderStaffPanel(member, warnings, orgHistory) {
  return `
    <div class="card" style="margin-top:20px;padding:22px;border-left:3px solid var(--danger);">
      <h2 style="font-size:1.05rem;color:var(--teal-800);">Staff: career management</h2>
      <p style="font-size:0.8rem;color:var(--muted);margin-top:4px;">Only visible to you because you hold career.manage.</p>

      <div style="margin-top:16px;">
        <h3 style="font-size:0.9rem;color:var(--teal-800);">Warnings</h3>
        <div id="warnings-list" style="margin-top:8px;">
          ${
            warnings.length === 0
              ? `<p style="font-size:0.82rem;color:var(--muted);">No warnings on file.</p>`
              : warnings
                  .map(
                    (w) => `
                    <div style="padding:8px 0;border-bottom:1px solid var(--line);font-size:0.85rem;">
                      <p>${escapeHTML(w.reason)}</p>
                      <p style="color:var(--muted);font-size:0.75rem;margin-top:2px;">by ${escapeHTML(w.issued_by_name || "Unknown")} · ${new Date(w.created_at).toLocaleDateString()}</p>
                    </div>`
                  )
                  .join("")
          }
        </div>
        <form id="warning-form" style="margin-top:10px;display:flex;gap:8px;">
          <input type="text" id="warning-reason" placeholder="Reason for warning" required style="flex:1;" />
          <button type="submit" class="btn btn-danger btn-sm">Issue warning</button>
        </form>
      </div>

      <div style="margin-top:20px;">
        <h3 style="font-size:0.9rem;color:var(--teal-800);">Org history</h3>
        <div style="margin-top:8px;">
          ${
            orgHistory.length === 0
              ? `<p style="font-size:0.82rem;color:var(--muted);">No history yet.</p>`
              : orgHistory
                  .map(
                    (h) => `
                    <div style="padding:6px 0;border-bottom:1px solid var(--line);font-size:0.82rem;">
                      <span style="color:var(--teal-700);">${escapeHTML(h.event_type)}</span> —
                      ${escapeHTML(h.org_unit_name_snapshot || "")} ${h.note ? `(${escapeHTML(h.note)})` : ""}
                      <span style="color:var(--muted);"> · ${new Date(h.created_at).toLocaleDateString()}</span>
                    </div>`
                  )
                  .join("")
          }
        </div>
      </div>
    </div>
  `;
}

function wireStaffPanel(member) {
  const warnForm = document.getElementById("warning-form");
  if (warnForm) {
    warnForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const reason = document.getElementById("warning-reason").value;
      await fetch(`/api/members/${member.id}/warnings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason })
      });
      render();
    });
  }

  const medalBtn = document.getElementById("award-medal-btn");
  if (medalBtn) {
    medalBtn.addEventListener("click", async () => {
      await loadMedalCatalog();
      if (medalCatalog.length === 0) {
        alert("No medal types exist yet — create one from Dashboard → Career.");
        return;
      }
      openModal(`
        <h3>Award a medal</h3>
        <form id="award-form">
          <div class="modal-field">
            <label for="medal-select">Medal</label>
            <select id="medal-select">
              ${medalCatalog.map((m) => `<option value="${m.id}">${m.icon || "⭐"} ${escapeHTML(m.name)}</option>`).join("")}
            </select>
          </div>
          <div class="modal-field">
            <label for="medal-note">Note (optional)</label>
            <input id="medal-note" type="text" placeholder="For valor at..." />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
            <button type="submit" class="btn btn-gold">Award</button>
          </div>
        </form>
      `);
      document.getElementById("modal-cancel").addEventListener("click", closeModal);
      document.getElementById("award-form").addEventListener("submit", async (ev) => {
        ev.preventDefault();
        await fetch(`/api/members/${member.id}/medals`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            medalId: Number(document.getElementById("medal-select").value),
            note: document.getElementById("medal-note").value
          })
        });
        closeModal();
        render();
      });
    });
  }
}

// Minimal modal helpers (profile page doesn't load the dashboard's router.js).
function openModal(html) {
  let backdrop = document.getElementById("modal-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "modal-backdrop";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `<div class="modal" id="modal-content"></div>`;
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
  }
  document.getElementById("modal-content").innerHTML = html;
  backdrop.classList.add("open");
}
function closeModal() {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop) backdrop.classList.remove("open");
}

document.addEventListener("hcs:session", (e) => {
  viewerUser = e.detail.user;
  render();
});
