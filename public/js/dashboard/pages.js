let pagesCache = { pages: [], roles: [] };
let editingPageId = null;
let editingBlocks = [];

const BLOCK_DEFAULTS = {
  heading: { text: "" },
  text: { html: "" },
  image: { url: "", alt: "", caption: "" },
  button: { label: "", url: "", style: "solid" },
  divider: {},
  card_grid: { eyebrow: "", heading: "", cards: [{ title: "", body: "" }] }
};

function blockEditorRowHTML(block, idx) {
  const c = block.content || {};
  let fields = "";
  if (block.type === "heading") {
    fields = `<div class="field"><label>Text</label><input type="text" data-b-text value="${escapeHTML(c.text || "")}" /></div>`;
  } else if (block.type === "text") {
    fields = `<div class="field"><label>HTML content</label><textarea data-b-html rows="4">${escapeHTML(c.html || "")}</textarea></div>`;
  } else if (block.type === "image") {
    fields = `
      <div class="field"><label>Image URL</label><input type="text" data-b-url value="${escapeHTML(c.url || "")}" /></div>
      <div class="field"><label>Alt text</label><input type="text" data-b-alt value="${escapeHTML(c.alt || "")}" /></div>
      <div class="field"><label>Caption (optional)</label><input type="text" data-b-caption value="${escapeHTML(c.caption || "")}" /></div>`;
  } else if (block.type === "button") {
    fields = `
      <div class="field"><label>Label</label><input type="text" data-b-label value="${escapeHTML(c.label || "")}" /></div>
      <div class="field"><label>Link URL</label><input type="text" data-b-linkurl value="${escapeHTML(c.url || "")}" /></div>
      <div class="field"><label>Style</label>
        <select data-b-style>
          <option value="solid" ${c.style !== "outline" ? "selected" : ""}>Solid (gold)</option>
          <option value="outline" ${c.style === "outline" ? "selected" : ""}>Outline</option>
        </select>
      </div>`;
  } else if (block.type === "card_grid") {
    fields = `
      <div class="field"><label>Eyebrow (optional)</label><input type="text" data-b-eyebrow value="${escapeHTML(c.eyebrow || "")}" /></div>
      <div class="field"><label>Heading (optional)</label><input type="text" data-b-heading value="${escapeHTML(c.heading || "")}" /></div>
      <div class="field"><label>Cards (one per line, "Title | Body")</label>
        <textarea data-b-cards rows="4">${escapeHTML((c.cards || []).map((card) => `${card.title} | ${card.body}`).join("\n"))}</textarea>
      </div>`;
  }

  return `
    <div class="block-editor-row" data-block-row="${idx}" data-block-type="${block.type}">
      <div class="block-editor-head">
        <span class="block-type-label">${block.type.replace("_", " ")}</span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-muted btn-sm" data-move-up>↑</button>
          <button type="button" class="btn btn-muted btn-sm" data-move-down>↓</button>
          <button type="button" class="btn btn-danger btn-sm" data-remove-block>Remove</button>
        </div>
      </div>
      ${fields || `<p style="font-size:0.8rem;color:var(--muted);">No settings for this block.</p>`}
    </div>`;
}

function readBlockFromRow(row) {
  const type = row.dataset.blockType;
  const content = {};
  if (type === "heading") content.text = row.querySelector("[data-b-text]").value;
  if (type === "text") content.html = row.querySelector("[data-b-html]").value;
  if (type === "image") {
    content.url = row.querySelector("[data-b-url]").value;
    content.alt = row.querySelector("[data-b-alt]").value;
    content.caption = row.querySelector("[data-b-caption]").value;
  }
  if (type === "button") {
    content.label = row.querySelector("[data-b-label]").value;
    content.url = row.querySelector("[data-b-linkurl]").value;
    content.style = row.querySelector("[data-b-style]").value;
  }
  if (type === "card_grid") {
    content.eyebrow = row.querySelector("[data-b-eyebrow]").value;
    content.heading = row.querySelector("[data-b-heading]").value;
    content.cards = row
      .querySelector("[data-b-cards]")
      .value.split("\n")
      .map((line) => line.split("|"))
      .filter((parts) => parts[0] && parts[0].trim())
      .map((parts) => ({ title: parts[0].trim(), body: (parts[1] || "").trim() }));
  }
  return { type, content };
}

function renderBlockEditor() {
  const container = document.getElementById("block-editor-container");
  container.innerHTML = editingBlocks.map((b, i) => blockEditorRowHTML(b, i)).join("");

  container.querySelectorAll("[data-block-row]").forEach((row) => {
    const idx = Number(row.dataset.blockRow);
    row.querySelector("[data-remove-block]").addEventListener("click", () => {
      editingBlocks.splice(idx, 1);
      commitRowsToState();
      renderBlockEditor();
    });
    row.querySelector("[data-move-up]").addEventListener("click", () => {
      commitRowsToState();
      if (idx > 0) [editingBlocks[idx - 1], editingBlocks[idx]] = [editingBlocks[idx], editingBlocks[idx - 1]];
      renderBlockEditor();
    });
    row.querySelector("[data-move-down]").addEventListener("click", () => {
      commitRowsToState();
      if (idx < editingBlocks.length - 1) [editingBlocks[idx + 1], editingBlocks[idx]] = [editingBlocks[idx], editingBlocks[idx + 1]];
      renderBlockEditor();
    });
  });
}

function commitRowsToState() {
  const container = document.getElementById("block-editor-container");
  const rows = [...container.querySelectorAll("[data-block-row]")];
  editingBlocks = rows.map(readBlockFromRow);
}

async function openPageEditor(pageSummary) {
  const res = await fetch(`/api/pages/admin/${pageSummary.id}`);
  const { page } = await res.json();
  editingPageId = page.id;
  editingBlocks = page.blocks.map((b) => ({ type: b.type, content: b.content }));

  const panel = document.querySelector('[data-panel="pages"]');
  panel.innerHTML = `
    <button class="eyebrow" id="back-to-pages" style="background:none;border:none;cursor:pointer;text-decoration:underline;padding:0;">&larr; All pages</button>
    <h2 style="margin-top:10px;">${escapeHTML(page.title)}${page.is_home ? " (Home)" : ""}</h2>
    <p style="font-size:0.85rem;color:var(--muted);margin-top:4px;">
      ${page.is_home ? "Rendered below the hero on the home page." : `Visit at <span style="font-family:var(--font-mono);">/p/${escapeHTML(page.slug)}</span> once linked from a tab, or directly.`}
    </p>

    <div id="block-editor-container" style="margin-top:20px;"></div>

    <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
      ${Object.keys(BLOCK_DEFAULTS)
        .map((t) => `<button type="button" class="btn btn-muted btn-sm" data-add-block="${t}">+ ${t.replace("_", " ")}</button>`)
        .join("")}
    </div>

    <button class="btn btn-gold" id="save-blocks-btn" style="margin-top:20px;">Save page content</button>
    <p class="error-text" id="page-save-error" style="margin-top:10px;"></p>
  `;

  renderBlockEditor();

  document.getElementById("back-to-pages").addEventListener("click", () => window.dashboardPanels.pages());
  panel.querySelectorAll("[data-add-block]").forEach((btn) => {
    btn.addEventListener("click", () => {
      commitRowsToState();
      editingBlocks.push({ type: btn.dataset.addBlock, content: { ...BLOCK_DEFAULTS[btn.dataset.addBlock] } });
      renderBlockEditor();
    });
  });
  document.getElementById("save-blocks-btn").addEventListener("click", async () => {
    commitRowsToState();
    const res2 = await fetch(`/api/pages/${editingPageId}/blocks`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks: editingBlocks })
    });
    const data = await res2.json();
    if (!res2.ok) {
      document.getElementById("page-save-error").textContent = data.error || "Could not save.";
      return;
    }
    document.getElementById("page-save-error").textContent = "Saved.";
    document.getElementById("page-save-error").style.color = "var(--success)";
  });
}

function newPageModalHTML() {
  return `
    <h3>New page</h3>
    <form id="new-page-form">
      <div class="modal-field"><label for="np-title">Title</label><input id="np-title" type="text" required /></div>
      <div class="modal-field"><label for="np-slug">Slug (URL: /p/slug)</label><input id="np-slug" type="text" placeholder="e.g. about-us" required /></div>
      <div class="modal-field">
        <label for="np-visibility">Visible to</label>
        <select id="np-visibility">
          <option value="public">Everyone</option>
          <option value="members">Any signed-in member</option>
          <option value="role">Specific role</option>
        </select>
      </div>
      <div class="modal-field" id="np-role-field" style="display:none;">
        <label for="np-role">Required role</label>
        <select id="np-role">${pagesCache.roles.map((r) => `<option value="${r.id}">${escapeHTML(r.name)}</option>`).join("")}</select>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">Create page</button>
      </div>
    </form>
  `;
}

window.dashboardPanels.pages = async function pagesPanel() {
  const panel = document.querySelector('[data-panel="pages"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/pages/admin/all");
  pagesCache = await res.json();

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Pages</h2>
        <p>Block-based content pages — Home, Rules, Privacy, and anything custom you add.</p>
      </div>
      <button class="btn btn-gold" id="new-page-btn">+ New page</button>
    </div>
    <table class="data-table">
      <thead><tr><th>Title</th><th>Slug</th><th>Visible to</th><th></th></tr></thead>
      <tbody>
        ${pagesCache.pages
          .map(
            (p) => `
            <tr>
              <td>${escapeHTML(p.title)}${p.is_home ? ' <span class="tag">Home</span>' : ""}</td>
              <td style="font-family:var(--font-mono);font-size:0.8rem;">/p/${escapeHTML(p.slug)}</td>
              <td>${p.visibility}</td>
              <td class="row-actions">
                <button class="btn btn-muted btn-sm" data-edit="${p.id}">Edit content</button>
                ${!p.is_home ? `<button class="btn btn-danger btn-sm" data-delete="${p.id}">Delete</button>` : ""}
              </td>
            </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;

  document.getElementById("new-page-btn").addEventListener("click", () => {
    openModal(newPageModalHTML());
    document.getElementById("modal-cancel").addEventListener("click", closeModal);
    document.getElementById("np-visibility").addEventListener("change", (e) => {
      document.getElementById("np-role-field").style.display = e.target.value === "role" ? "" : "none";
    });
    document.getElementById("new-page-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const res2 = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.getElementById("np-title").value,
          slug: document.getElementById("np-slug").value,
          visibility: document.getElementById("np-visibility").value,
          requiredRoleId: document.getElementById("np-visibility").value === "role" ? Number(document.getElementById("np-role").value) : null
        })
      });
      const data = await res2.json();
      if (!res2.ok) {
        ev.target.querySelector(".error-text").textContent = data.error || "Something went wrong.";
        return;
      }
      closeModal();
      window.dashboardPanels.pages();
    });
  });

  panel.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = pagesCache.pages.find((x) => String(x.id) === btn.dataset.edit);
      openPageEditor(p);
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this page?")) return;
      await fetch(`/api/pages/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels.pages();
    });
  });
};
