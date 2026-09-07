function categoryModalHTML() {
  return `
    <h3>New category</h3>
    <form id="category-form">
      <div class="modal-field">
        <label for="c-name">Name</label>
        <input id="c-name" name="name" type="text" required />
      </div>
      <div class="modal-field">
        <label for="c-description">Description</label>
        <textarea id="c-description" name="description" rows="2"></textarea>
      </div>
      <div class="modal-field">
        <label for="c-position">Position</label>
        <input id="c-position" name="position" type="text" value="0" />
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">Create category</button>
      </div>
    </form>
  `;
}

window.dashboardPanels.forums = async function forumsPanel() {
  const panel = document.querySelector('[data-panel="forums"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const catRes = await fetch("/api/forums/categories");
  const { categories } = await catRes.json();

  const threadsByCategory = await Promise.all(
    categories.map((c) => fetch(`/api/forums/categories/${c.id}/threads`).then((r) => r.json()))
  );
  const allThreads = categories.flatMap((c, i) =>
    threadsByCategory[i].threads.map((t) => ({ ...t, categoryName: c.name, categoryId: c.id }))
  );

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Forums</h2>
        <p>Manage categories and moderate threads. Members post from the public Forums page.</p>
      </div>
      <button class="btn btn-gold" id="new-category-btn">+ New category</button>
    </div>

    <h3 style="font-size:1rem;color:var(--teal-800);margin-bottom:12px;">Categories</h3>
    ${
      categories.length === 0
        ? `<div class="empty-state">No categories yet.</div>`
        : `<table class="data-table" style="margin-bottom:32px;">
            <thead><tr><th>Name</th><th>Threads</th><th></th></tr></thead>
            <tbody>
              ${categories
                .map(
                  (c) => `
                  <tr>
                    <td>${escapeHTML(c.name)}<br/><span style="font-size:0.78rem;color:var(--muted);">${escapeHTML(c.description || "")}</span></td>
                    <td>${c.threadCount}</td>
                    <td class="row-actions"><button class="btn btn-danger btn-sm" data-delete-category="${c.id}">Delete</button></td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>`
    }

    <h3 style="font-size:1rem;color:var(--teal-800);margin-bottom:12px;">Recent threads</h3>
    ${
      allThreads.length === 0
        ? `<div class="empty-state">No threads yet.</div>`
        : `<table class="data-table">
            <thead><tr><th>Thread</th><th>Category</th><th></th></tr></thead>
            <tbody>
              ${allThreads
                .map(
                  (t) => `
                  <tr>
                    <td><a href="/forum-thread.html?thread=${t.id}" style="color:var(--teal-700);text-decoration:underline;">${t.pinned ? "📌 " : ""}${t.locked ? "🔒 " : ""}${escapeHTML(t.title)}</a></td>
                    <td>${escapeHTML(t.categoryName)}</td>
                    <td class="row-actions">
                      <button class="btn btn-muted btn-sm" data-pin="${t.id}" data-pinned="${t.pinned}">${t.pinned ? "Unpin" : "Pin"}</button>
                      <button class="btn btn-muted btn-sm" data-lock="${t.id}" data-locked="${t.locked}">${t.locked ? "Unlock" : "Lock"}</button>
                      <button class="btn btn-danger btn-sm" data-delete-thread="${t.id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>`
    }
  `;

  document.getElementById("new-category-btn").addEventListener("click", () => {
    openModal(categoryModalHTML());
    document.getElementById("modal-cancel").addEventListener("click", closeModal);
    document.getElementById("category-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const res = await fetch("/api/forums/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), description: fd.get("description"), position: Number(fd.get("position")) || 0 })
      });
      const data = await res.json();
      if (!res.ok) {
        ev.target.querySelector(".error-text").textContent = data.error || "Something went wrong.";
        return;
      }
      closeModal();
      window.dashboardPanels.forums();
    });
  });

  panel.querySelectorAll("[data-delete-category]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this category and all its threads?")) return;
      await fetch(`/api/forums/categories/${btn.dataset.deleteCategory}`, { method: "DELETE" });
      window.dashboardPanels.forums();
    });
  });

  panel.querySelectorAll("[data-pin]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await fetch(`/api/forums/threads/${btn.dataset.pin}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: btn.dataset.pinned !== "true" })
      });
      window.dashboardPanels.forums();
    });
  });

  panel.querySelectorAll("[data-lock]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await fetch(`/api/forums/threads/${btn.dataset.lock}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locked: btn.dataset.locked !== "true" })
      });
      window.dashboardPanels.forums();
    });
  });

  panel.querySelectorAll("[data-delete-thread]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this thread?")) return;
      await fetch(`/api/forums/threads/${btn.dataset.deleteThread}`, { method: "DELETE" });
      window.dashboardPanels.forums();
    });
  });
};
