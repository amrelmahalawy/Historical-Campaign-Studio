function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function init() {
  const root = document.getElementById("page-root");
  const match = window.location.pathname.match(/^\/p\/([^/]+)/);
  const slug = match ? match[1] : null;
  if (!slug) {
    root.innerHTML = `<div class="empty-state">No page specified.</div>`;
    return;
  }

  const res = await fetch(`/api/pages/by-slug/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">You don't have access to this, or it doesn't exist. <a href="/login">Sign in</a>?</div>`;
    return;
  }
  const { page } = await res.json();
  document.title = `${page.title} — Historical Campaign Studio`;

  root.innerHTML = `
    <p class="eyebrow">${escapeHTML(page.title)}</p>
    <div style="margin-top:16px;">${renderBlocks(page.blocks)}</div>
  `;
}

init();
