function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function init() {
  const list = document.getElementById("factions-list");
  try {
    const res = await fetch("/api/org-units");
    const { units } = await res.json();
    if (units.length === 0) {
      list.outerHTML = `<div class="empty-state">No factions have been set up yet.</div>`;
      return;
    }
    list.innerHTML = units
      .map(
        (u) => `
        <a href="/factions/${u.slug}" class="card org-card" style="border-left-color:${escapeHTML(u.bannerColor)};text-decoration:none;">
          <p class="unit-type">${escapeHTML(u.unitType)}</p>
          <h3 class="card-title">${escapeHTML(u.name)}</h3>
          <p class="card-body">${escapeHTML(u.description || "")}</p>
          <p style="font-size:0.78rem;color:var(--muted);margin-top:8px;">${u.children.length} sub-unit${u.children.length === 1 ? "" : "s"} · ${u.memberCount} member${u.memberCount === 1 ? "" : "s"}</p>
        </a>`
      )
      .join("");
  } catch {
    list.outerHTML = `<div class="empty-state">Couldn't load factions.</div>`;
  }
}

init();
