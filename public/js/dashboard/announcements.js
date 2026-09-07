let announcementsCache = [];

function announcementModalHTML(a) {
  return `
    <h3>${a ? "Edit announcement" : "New announcement"}</h3>
    <form id="announcement-form">
      <div class="modal-field">
        <label for="a-title">Title</label>
        <input id="a-title" name="title" type="text" value="${a ? escapeHTML(a.title) : ""}" required />
      </div>
      <div class="modal-field">
        <label for="a-body">Body</label>
        <textarea id="a-body" name="body" rows="5" required>${a ? escapeHTML(a.body) : ""}</textarea>
      </div>
      <div class="modal-field checkbox-row">
        <input id="a-pinned" name="pinned" type="checkbox" ${a && a.pinned ? "checked" : ""} />
        <label for="a-pinned" style="margin:0;">Pin to top / show on home page</label>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">${a ? "Save changes" : "Post announcement"}</button>
      </div>
    </form>
  `;
}

function wireAnnouncementModal(a) {
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
  const form = document.getElementById("announcement-form");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const payload = { title: fd.get("title"), body: fd.get("body"), pinned: fd.get("pinned") === "on" };

    const res = await fetch(a ? `/api/announcements/${a.id}` : "/api/announcements", {
      method: a ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      form.querySelector(".error-text").textContent = data.error || "Something went wrong.";
      return;
    }
    closeModal();
    window.dashboardPanels.announcements();
  });
}

window.dashboardPanels.announcements = async function announcementsPanel() {
  const panel = document.querySelector('[data-panel="announcements"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/announcements");
  const data = await res.json();
  announcementsCache = data.announcements;

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Announcements</h2>
        <p>Posted here show up on the Announcements tab, and pinned ones preview on the home page.</p>
      </div>
      <button class="btn btn-gold" id="new-announcement-btn">+ New announcement</button>
    </div>
    ${
      announcementsCache.length === 0
        ? `<div class="empty-state">Nothing posted yet.</div>`
        : announcementsCache
            .map(
              (a) => `
              <div class="card" style="padding:18px 22px;margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
                  <div>
                    <p style="font-weight:600;color:var(--teal-800);">${a.pinned ? "📌 " : ""}${escapeHTML(a.title)}</p>
                    <p style="font-size:0.85rem;color:var(--ink);margin-top:6px;white-space:pre-wrap;">${escapeHTML(a.body)}</p>
                    <p style="font-size:0.75rem;color:var(--muted);margin-top:8px;">${new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                  <div class="row-actions">
                    <button class="btn btn-muted btn-sm" data-edit="${a.id}">Edit</button>
                    <button class="btn btn-danger btn-sm" data-delete="${a.id}">Delete</button>
                  </div>
                </div>
              </div>`
            )
            .join("")
    }
  `;

  document.getElementById("new-announcement-btn").addEventListener("click", () => {
    openModal(announcementModalHTML(null));
    wireAnnouncementModal(null);
  });

  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = announcementsCache.find((x) => String(x.id) === btn.dataset.edit);
      openModal(announcementModalHTML(a));
      wireAnnouncementModal(a);
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this announcement?")) return;
      await fetch(`/api/announcements/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels.announcements();
    });
  });
};
