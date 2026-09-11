function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function init() {
  const list = document.getElementById("games-list");
  try {
    const res = await fetch("/api/games");
    const { games } = await res.json();
    if (games.length === 0) {
      list.outerHTML = `<div class="empty-state">No games published yet.</div>`;
      return;
    }
    list.innerHTML = games
      .map(
        (g) => `
        <a href="/games/${g.slug}" class="card org-card" style="border-left-color:${escapeHTML(g.banner_color)};text-decoration:none;">
          <h3 class="card-title">${escapeHTML(g.title)}</h3>
          <p class="card-body">${escapeHTML(g.description || "")}</p>
        </a>`
      )
      .join("");
  } catch {
    list.outerHTML = `<div class="empty-state">Couldn't load games.</div>`;
  }
}

init();
