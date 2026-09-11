function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

let currentUser = null;

function roleBadges(author) {
  if (!author || !author.roles || author.roles.length === 0) return "";
  return author.roles
    .map((r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};font-size:0.68rem;">${escapeHTML(r.name)}</span>`)
    .join(" ");
}

async function renderCategories(root) {
  const res = await fetch("/api/forums/categories");
  const data = await res.json();

  root.innerHTML = `
    <p class="eyebrow">Forums</p>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">Forums</h1>
    <div class="rows" id="category-rows" style="margin-top:24px;"></div>
  `;

  const rows = document.getElementById("category-rows");
  if (data.categories.length === 0) {
    rows.outerHTML = `<div class="empty-state">No categories yet.</div>`;
    return;
  }
  rows.innerHTML = data.categories
    .map(
      (c) => `
      <a class="row" href="/forum/${c.id}" style="cursor:pointer;">
        <div>
          <h3>${escapeHTML(c.name)}</h3>
          <p>${escapeHTML(c.description || "")}</p>
        </div>
        <span class="tag">${c.threadCount} thread${c.threadCount === 1 ? "" : "s"}</span>
      </a>`
    )
    .join("");
}

async function renderThreads(root, categoryId) {
  const [catsRes, threadsRes] = await Promise.all([
    fetch("/api/forums/categories"),
    fetch(`/api/forums/categories/${categoryId}/threads`)
  ]);
  const cats = await catsRes.json();
  const category = cats.categories.find((c) => String(c.id) === String(categoryId));
  const { threads } = await threadsRes.json();

  root.innerHTML = `
    <a href="/forum" class="eyebrow" style="text-decoration:underline;">&larr; All forums</a>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">${escapeHTML(category ? category.name : "Category")}</h1>

    ${
      currentUser
        ? `
        <div class="card form-panel" style="margin-top:24px;">
          <h3 style="font-size:1rem;color:var(--teal-800);">Start a new thread</h3>
          <form id="new-thread-form" style="margin-top:12px;display:flex;flex-direction:column;gap:14px;">
            <div class="field"><label for="t-title">Title</label><input id="t-title" name="title" type="text" required /></div>
            <div class="field"><label for="t-body">First post</label><textarea id="t-body" name="body" rows="3" required></textarea></div>
            <div class="field"><label for="t-tags">Tags (comma separated, optional)</label><input id="t-tags" name="tags" type="text" placeholder="question, guide, bug" /></div>
            <p class="error-text"></p>
            <button type="submit" class="btn btn-gold" style="align-self:flex-start;">Post thread</button>
          </form>
        </div>`
        : `<div class="notice" style="margin-top:24px;"><a href="/login">Sign in with Discord</a> to start a thread.</div>`
    }

    <div class="rows" id="thread-rows" style="margin-top:24px;"></div>
  `;

  const rows = document.getElementById("thread-rows");
  if (threads.length === 0) {
    rows.outerHTML = `<div class="empty-state">No threads yet — be the first.</div>`;
  } else {
    rows.innerHTML = threads
      .map(
        (t) => `
        <a class="thread-row" href="/thread/${t.id}" style="cursor:pointer;text-decoration:none;">
          <div>
            <p class="thread-title">${t.pinned ? "📌 " : ""}${t.locked ? "🔒 " : ""}${escapeHTML(t.title)}</p>
            <p class="thread-meta">
              by ${escapeHTML(t.author ? t.author.displayName : "Unknown")} ${roleBadges(t.author)} · ${new Date(t.createdAt).toLocaleDateString()}
              ${(t.tags || []).map((tag) => `<span class="tag" style="margin-left:6px;">${escapeHTML(tag)}</span>`).join("")}
            </p>
          </div>
          <span class="tag">${t.postCount} repl${t.postCount === 1 ? "y" : "ies"}</span>
        </a>`
      )
      .join("");
  }

  const form = document.getElementById("new-thread-form");
  if (form) {
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = form.querySelector("button[type=submit]");
      const errorEl = form.querySelector(".error-text");
      btn.disabled = true;
      const fd = new FormData(form);
      const tags = String(fd.get("tags") || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      try {
        const res = await fetch(`/api/forums/categories/${categoryId}/threads`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: fd.get("title"), body: fd.get("body"), tags })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not post thread.");
        window.location.href = `/thread/${data.id}`;
      } catch (err) {
        btn.disabled = false;
        errorEl.textContent = err.message;
      }
    });
  }
}

document.addEventListener("hcs:session", (e) => {
  currentUser = e.detail.user;
  const root = document.getElementById("forum-root");
  const pathCategory = window.location.pathname.match(/^\/forum\/(\d+)/);
  const categoryId = pathCategory ? pathCategory[1] : new URLSearchParams(window.location.search).get("category");
  if (categoryId) {
    renderThreads(root, categoryId);
  } else {
    renderCategories(root);
  }
});
