function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function fieldHTML(field) {
  const id = `f-${field.name.replace(/\s+/g, "-").toLowerCase()}`;
  if (field.type === "textarea") {
    return `
      <div class="field" style="margin-top:18px;">
        <label for="${id}">${escapeHTML(field.label)}</label>
        <textarea id="${id}" name="${escapeHTML(field.name)}" rows="4" required></textarea>
      </div>`;
  }
  if (field.type === "select") {
    const options = (field.options || [])
      .map((o) => `<option>${escapeHTML(o)}</option>`)
      .join("");
    return `
      <div class="field" style="margin-top:18px;">
        <label for="${id}">${escapeHTML(field.label)}</label>
        <select id="${id}" name="${escapeHTML(field.name)}" required>
          <option value="" disabled selected>Choose one</option>
          ${options}
        </select>
      </div>`;
  }
  return `
    <div class="field" style="margin-top:18px;">
      <label for="${id}">${escapeHTML(field.label)}</label>
      <input id="${id}" name="${escapeHTML(field.name)}" type="text" required />
    </div>`;
}

async function renderApplicationsTab(root, tab) {
  if (!tab.application_form_id) {
    root.innerHTML = `<div class="empty-state">This tab isn't connected to a form yet.</div>`;
    return;
  }
  const res = await fetch(`/api/applications/forms/${tab.application_form_id}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">That form is no longer available.</div>`;
    return;
  }
  const { form } = await res.json();

  root.innerHTML = `
    <p class="eyebrow">Application</p>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">${escapeHTML(form.title)}</h1>
    ${form.description ? `<p style="margin-top:12px;color:var(--muted);">${escapeHTML(form.description)}</p>` : ""}

    ${
      form.status === "closed"
        ? `<div class="notice" style="margin-top:24px;">This form is currently closed to new submissions.</div>`
        : `<div class="card form-panel" style="margin-top:24px;">
            <form id="app-form">
              ${form.fields.map(fieldHTML).join("")}
              <p class="error-text"></p>
              <button type="submit" class="btn btn-gold btn-full" style="margin-top:8px;">Submit</button>
            </form>
          </div>`
    }
  `;

  const formEl = document.getElementById("app-form");
  if (!formEl) return;
  formEl.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const btn = formEl.querySelector("button[type=submit]");
    const errorEl = formEl.querySelector(".error-text");
    btn.disabled = true;
    btn.textContent = "Sending…";

    const data = new FormData(formEl);
    const answers = {};
    for (const [k, v] of data.entries()) answers[k] = v;

    try {
      const submitRes = await fetch(`/api/applications/forms/${tab.application_form_id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers })
      });
      const result = await submitRes.json();
      if (!submitRes.ok) throw new Error(result.error || "Something went wrong.");

      root.querySelector(".card").innerHTML = `
        <div class="form-done">
          <p class="eyebrow">Received</p>
          <h3>Your application is in.</h3>
          <p>Studio leadership reviews these on a rolling basis.</p>
        </div>`;
    } catch (err) {
      btn.disabled = false;
      btn.textContent = "Submit";
      errorEl.textContent = err.message;
    }
  });
}

async function renderAnnouncementsTab(root) {
  const res = await fetch("/api/announcements");
  const data = await res.json();

  root.innerHTML = `
    <p class="eyebrow">Announcements</p>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">Studio announcements</h1>
    <div id="announcements-list" style="margin-top:28px;"></div>
  `;

  const list = document.getElementById("announcements-list");
  if (data.announcements.length === 0) {
    list.innerHTML = `<div class="empty-state">Nothing posted yet.</div>`;
    return;
  }
  list.innerHTML = data.announcements
    .map(
      (a) => `
      <div class="card" style="padding:20px 22px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <p style="font-weight:600;color:var(--teal-800);">${a.pinned ? "📌 " : ""}${escapeHTML(a.title)}</p>
          <span style="font-size:0.78rem;color:var(--muted);">${new Date(a.createdAt).toLocaleDateString()}</span>
        </div>
        <p style="margin-top:8px;font-size:0.9rem;color:var(--ink);white-space:pre-wrap;">${escapeHTML(a.body)}</p>
        ${a.author ? `<p style="margin-top:10px;font-size:0.78rem;color:var(--muted);">— ${escapeHTML(a.author.displayName)}</p>` : ""}
      </div>`
    )
    .join("");
}

async function renderPageTab(root, tab) {
  if (!tab.page_id) {
    root.innerHTML = `<div class="empty-state">This tab isn't connected to a page yet.</div>`;
    return;
  }
  const pageRes = await fetch(`/api/pages/by-id/${tab.page_id}`);
  if (!pageRes.ok) {
    root.innerHTML = `<div class="empty-state">That page is no longer available.</div>`;
    return;
  }
  const { page } = await pageRes.json();
  root.innerHTML = `
    <p class="eyebrow">${escapeHTML(tab.label)}</p>
    <h1 style="margin-top:10px;font-size:2rem;color:var(--teal-800);">${escapeHTML(page.title)}</h1>
    <div style="margin-top:16px;">${renderBlocks(page.blocks)}</div>
  `;
}

function renderCustomTab(root, tab) {
  root.innerHTML = `
    <p class="eyebrow">${escapeHTML(tab.label)}</p>
    <div style="margin-top:16px;">${tab.content || `<p style="color:var(--muted);">Nothing here yet.</p>`}</div>
  `;
}

async function init() {
  const root = document.getElementById("tab-root");
  const pathMatch = window.location.pathname.match(/^\/t\/([^/]+)/);
  const slug = pathMatch ? decodeURIComponent(pathMatch[1]) : new URLSearchParams(window.location.search).get("slug");
  if (!slug) {
    root.innerHTML = `<div class="empty-state">No tab specified.</div>`;
    return;
  }

  const res = await fetch(`/api/tabs/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">You don't have access to this, or it doesn't exist. <a href="/login">Sign in</a>?</div>`;
    return;
  }
  const { tab } = await res.json();
  document.title = `${tab.label} — Historical Campaign Studio`;

  if (tab.type === "applications") return renderApplicationsTab(root, tab);
  if (tab.type === "announcements") return renderAnnouncementsTab(root);
  if (tab.type === "page") return renderPageTab(root, tab);
  if (tab.type === "forum") return void (window.location.href = "/forum");
  if (tab.type === "org_units") return void (window.location.href = "/factions");
  if (tab.type === "games") return void (window.location.href = "/games");
  return renderCustomTab(root, tab);
}

document.addEventListener("DOMContentLoaded", init);
