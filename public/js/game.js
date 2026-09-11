function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function init() {
  const root = document.getElementById("game-root");
  const match = window.location.pathname.match(/^\/games\/([^/]+)/);
  const slug = match ? match[1] : null;
  if (!slug) {
    root.innerHTML = `<div class="empty-state">No game specified.</div>`;
    return;
  }

  const res = await fetch(`/api/games/by-slug/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">That game doesn't exist.</div>`;
    return;
  }
  const { game, news } = await res.json();
  document.title = `${game.title} — Historical Campaign Studio`;

  root.innerHTML = `
    <a href="/games" class="eyebrow" style="text-decoration:underline;">&larr; All games</a>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">${escapeHTML(game.title)}</h1>
    <p style="margin-top:12px;color:var(--muted);max-width:560px;">${escapeHTML(game.description || "")}</p>
    ${game.roblox_url ? `<a href="${escapeHTML(game.roblox_url)}" target="_blank" rel="noreferrer" class="btn btn-gold" style="margin-top:20px;display:inline-flex;">Play on Roblox</a>` : ""}

    <h2 class="eyebrow" style="margin-top:36px;">News & updates</h2>
    <div style="margin-top:16px;">
      ${
        news.length === 0
          ? `<div class="empty-state">No news posted yet.</div>`
          : news
              .map(
                (n) => `
                <div class="card" style="padding:20px 22px;margin-bottom:14px;">
                  <div style="display:flex;justify-content:space-between;gap:10px;">
                    <p style="font-weight:600;color:var(--teal-800);">${escapeHTML(n.title)}</p>
                    <span style="font-size:0.78rem;color:var(--muted);">${new Date(n.published_at).toLocaleDateString()}</span>
                  </div>
                  <p style="margin-top:8px;font-size:0.9rem;color:var(--ink);white-space:pre-wrap;">${escapeHTML(n.body)}</p>
                </div>`
              )
              .join("")
      }
    </div>
  `;
}

init();
