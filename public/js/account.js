const PROVIDER_LABELS = { discord: "Discord", google: "Google", roblox: "Roblox" };
const PROVIDER_ICONS = { discord: "🎮", google: "✉️", roblox: "🧱" };

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function renderAccount(user) {
  const root = document.getElementById("account-root");

  const rolesHTML = user.roles.length
    ? user.roles
        .map((r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};">${escapeHTML(r.name)}</span>`)
        .join(" ")
    : `<span style="color:var(--muted);font-size:0.85rem;">No roles assigned yet</span>`;

  const linkedHTML = user.linkedAccounts
    .map((a) => {
      const label = a.label ? ` (${escapeHTML(a.label)})` : "";
      return `
        <div class="linked-account-row">
          <div class="linked-account-meta">
            <span class="provider-badge">${PROVIDER_ICONS[a.provider] || "🔗"}</span>
            <div>
              <p style="font-weight:600;">${PROVIDER_LABELS[a.provider]}${label}</p>
              <p style="font-size:0.82rem;color:var(--muted);">${escapeHTML(a.username || "")}</p>
            </div>
          </div>
          <button class="btn btn-danger btn-sm" data-unlink="${a.id}">Unlink</button>
        </div>
      `;
    })
    .join("");

  const params = new URLSearchParams(window.location.search);
  const notice = params.get("linked")
    ? `<div class="notice" style="margin-bottom:20px;">Account linked.</div>`
    : params.get("error") === "already_linked_elsewhere"
    ? `<div class="login-error" style="display:block;margin-bottom:20px;">That account is already linked to a different profile.</div>`
    : "";

  root.innerHTML = `
    <p class="eyebrow">My account</p>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">${escapeHTML(user.displayName)}</h1>
    <div style="margin-top:12px;">${rolesHTML}</div>

    <div style="margin-top:32px;">${notice}</div>

    <div class="card" style="margin-top:8px;padding:24px;">
      <h2 style="font-size:1.1rem;color:var(--teal-800);">Linked accounts</h2>
      <p style="font-size:0.85rem;color:var(--muted);margin-top:4px;">
        Keep at least one linked account so you can always sign back in.
      </p>
      <div style="margin-top:16px;">${linkedHTML}</div>

      <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:10px;">
        <a href="/auth/discord/start?mode=link" class="btn btn-muted btn-sm">+ Link Discord</a>
        <a href="/auth/google/start?mode=link" class="btn btn-muted btn-sm">+ Link Google</a>
        <a href="/auth/roblox/start?mode=link" class="btn btn-muted btn-sm">+ Link Roblox</a>
      </div>
      <p style="font-size:0.78rem;color:var(--muted);margin-top:12px;">
        Linking the same provider again (while signed into a different account
        on that platform) adds it as an alt instead of replacing your existing one.
      </p>
    </div>
  `;

  root.querySelectorAll("[data-unlink]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Unlink this account?")) return;
      const res = await fetch("/auth/unlink", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkedAccountId: Number(btn.dataset.unlink) })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Could not unlink that account.");
        return;
      }
      window.location.reload();
    });
  });
}

document.addEventListener("hcs:session", (e) => {
  if (!e.detail.user) {
    window.location.href = "/login.html";
    return;
  }
  renderAccount(e.detail.user);
});
