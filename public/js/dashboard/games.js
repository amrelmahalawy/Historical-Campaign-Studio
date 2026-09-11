let gamesCache = [];
let viewingGameId = null;

function gameModalHTML(game) {
  return `
    <h3>${game ? "Edit game" : "New game"}</h3>
    <form id="game-form">
      <div class="modal-field"><label for="g-title">Title</label><input id="g-title" type="text" value="${game ? escapeHTML(game.title) : ""}" required /></div>
      ${!game ? `<div class="modal-field"><label for="g-slug">Slug</label><input id="g-slug" type="text" placeholder="e.g. the-pacific-war" required /></div>` : ""}
      <div class="modal-field"><label for="g-description">Description</label><textarea id="g-description" rows="3">${game ? escapeHTML(game.description || "") : ""}</textarea></div>
      <div class="modal-field"><label for="g-url">Roblox URL</label><input id="g-url" type="text" value="${game ? escapeHTML(game.roblox_url || "") : ""}" /></div>
      <div class="modal-field">
        <label for="g-color">Banner color</label>
        <div class="color-field">
          <input type="color" id="g-color" class="color-swatch" value="${game ? game.banner_color : "#1C4E5D"}" />
          <input type="text" id="g-color-text" value="${game ? game.banner_color : "#1C4E5D"}" style="flex:1;" />
        </div>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">${game ? "Save changes" : "Create game"}</button>
      </div>
    </form>
  `;
}

function wireGameModal(game) {
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
  const colorPicker = document.getElementById("g-color");
  const colorText = document.getElementById("g-color-text");
  colorPicker.addEventListener("input", () => (colorText.value = colorPicker.value));

  document.getElementById("game-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const payload = {
      title: document.getElementById("g-title").value,
      description: document.getElementById("g-description").value,
      robloxUrl: document.getElementById("g-url").value,
      bannerColor: colorText.value
    };
    if (!game) payload.slug = document.getElementById("g-slug").value;

    const res = await fetch(game ? `/api/games/${game.id}` : "/api/games", {
      method: game ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      ev.target.querySelector(".error-text").textContent = data.error || "Something went wrong.";
      return;
    }
    closeModal();
    window.dashboardPanels.games();
  });
}

async function renderGameNews(game) {
  const panel = document.querySelector('[data-panel="games"]');
  const res = await fetch(`/api/games/by-slug/${game.slug}`);
  const { news } = await res.json();

  panel.innerHTML = `
    <button class="eyebrow" id="back-to-games" style="background:none;border:none;cursor:pointer;text-decoration:underline;padding:0;">&larr; All games</button>
    <h2 style="margin-top:10px;">${escapeHTML(game.title)} — news</h2>
    <form id="news-form" class="card form-panel" style="margin-top:16px;">
      <div class="field"><label>Title</label><input type="text" id="news-title" required /></div>
      <div class="field"><label>Body</label><textarea id="news-body" rows="4" required></textarea></div>
      <button type="submit" class="btn btn-gold" style="align-self:flex-start;">Post news</button>
    </form>
    <div style="margin-top:20px;">
      ${news
        .map(
          (n) => `
          <div class="card" style="padding:16px 20px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;">
              <p style="font-weight:600;color:var(--teal-800);">${escapeHTML(n.title)}</p>
              <button class="btn btn-danger btn-sm" data-delete-news="${n.id}">Delete</button>
            </div>
            <p style="font-size:0.85rem;margin-top:6px;">${escapeHTML(n.body)}</p>
          </div>`
        )
        .join("")}
    </div>
  `;

  document.getElementById("back-to-games").addEventListener("click", () => {
    viewingGameId = null;
    window.dashboardPanels.games();
  });
  document.getElementById("news-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    await fetch(`/api/games/${game.id}/news`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: document.getElementById("news-title").value, body: document.getElementById("news-body").value })
    });
    renderGameNews(game);
  });
  panel.querySelectorAll("[data-delete-news]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await fetch(`/api/games/news/${btn.dataset.deleteNews}`, { method: "DELETE" });
      renderGameNews(game);
    });
  });
}

window.dashboardPanels.games = async function gamesPanel() {
  const panel = document.querySelector('[data-panel="games"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/games");
  const data = await res.json();
  gamesCache = data.games;

  if (viewingGameId) {
    const game = gamesCache.find((g) => g.id === viewingGameId);
    if (game) return renderGameNews(game);
    viewingGameId = null;
  }

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Games</h2>
        <p>Published titles and their news feeds.</p>
      </div>
      <button class="btn btn-gold" id="new-game-btn">+ New game</button>
    </div>
    ${
      gamesCache.length === 0
        ? `<div class="empty-state">No games yet.</div>`
        : `<table class="data-table">
            <thead><tr><th>Title</th><th></th></tr></thead>
            <tbody>
              ${gamesCache
                .map(
                  (g) => `
                  <tr>
                    <td>${escapeHTML(g.title)}</td>
                    <td class="row-actions">
                      <button class="btn btn-muted btn-sm" data-news="${g.id}">News</button>
                      <button class="btn btn-muted btn-sm" data-edit="${g.id}">Edit</button>
                      <button class="btn btn-danger btn-sm" data-delete="${g.id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>`
    }
  `;

  document.getElementById("new-game-btn").addEventListener("click", () => {
    openModal(gameModalHTML(null));
    wireGameModal(null);
  });
  panel.querySelectorAll("[data-news]").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewingGameId = Number(btn.dataset.news);
      window.dashboardPanels.games();
    });
  });
  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const game = gamesCache.find((g) => g.id === Number(btn.dataset.edit));
      openModal(gameModalHTML(game));
      wireGameModal(game);
    });
  });
  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this game and its news?")) return;
      await fetch(`/api/games/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels.games();
    });
  });
};
