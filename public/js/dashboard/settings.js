let footerColumnsState = [];

function footerColumnRowHTML(col, idx) {
  return `
    <div class="block-editor-row" data-col-row="${idx}">
      <div class="block-editor-head">
        <input type="text" data-col-title value="${escapeHTML(col.title)}" placeholder="Column title" style="max-width:200px;" />
        <button type="button" class="btn btn-danger btn-sm" data-remove-col>Remove column</button>
      </div>
      <div data-links-container>
        ${(col.links || [])
          .map(
            (l, i) => `
            <div style="display:flex;gap:8px;margin-top:8px;" data-link-row="${i}">
              <input type="text" data-link-label value="${escapeHTML(l.label)}" placeholder="Label" style="flex:1;" />
              <input type="text" data-link-url value="${escapeHTML(l.url)}" placeholder="URL" style="flex:2;" />
              <button type="button" class="btn btn-muted btn-sm" data-remove-link>×</button>
            </div>`
          )
          .join("")}
      </div>
      <button type="button" class="btn btn-muted btn-sm" data-add-link style="margin-top:10px;">+ Add link</button>
    </div>`;
}

function readColumnsFromDOM() {
  return [...document.querySelectorAll("[data-col-row]")].map((row) => ({
    title: row.querySelector("[data-col-title]").value,
    links: [...row.querySelectorAll("[data-link-row]")].map((lr) => ({
      label: lr.querySelector("[data-link-label]").value,
      url: lr.querySelector("[data-link-url]").value
    }))
  }));
}

function renderFooterEditor() {
  const container = document.getElementById("footer-columns-container");
  container.innerHTML = footerColumnsState.map((c, i) => footerColumnRowHTML(c, i)).join("");

  container.querySelectorAll("[data-col-row]").forEach((row) => {
    row.querySelector("[data-remove-col]").addEventListener("click", () => {
      footerColumnsState = readColumnsFromDOM();
      footerColumnsState.splice(Number(row.dataset.colRow), 1);
      renderFooterEditor();
    });
    row.querySelector("[data-add-link]").addEventListener("click", () => {
      footerColumnsState = readColumnsFromDOM();
      footerColumnsState[Number(row.dataset.colRow)].links.push({ label: "", url: "" });
      renderFooterEditor();
    });
    row.querySelectorAll("[data-remove-link]").forEach((btn) => {
      btn.addEventListener("click", () => {
        footerColumnsState = readColumnsFromDOM();
        const colIdx = Number(row.dataset.colRow);
        const linkIdx = Number(btn.closest("[data-link-row]").dataset.linkRow);
        footerColumnsState[colIdx].links.splice(linkIdx, 1);
        renderFooterEditor();
      });
    });
  });
}

window.dashboardPanels.settings = async function settingsPanel() {
  const panel = document.querySelector('[data-panel="settings"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/settings");
  const { settings } = await res.json();
  footerColumnsState = JSON.parse(settings.footer_columns || "[]");

  panel.innerHTML = `
    <div class="dash-section-head"><div><h2>Site settings</h2><p>Hero text and footer content — changes go live immediately.</p></div></div>

    <div class="card" style="padding:22px;">
      <h3 style="font-size:1rem;color:var(--teal-800);">Home hero</h3>
      <div class="field" style="margin-top:14px;"><label>Site name</label><input type="text" id="s-site-name" value="${escapeHTML(settings.site_name || "")}" /></div>
      <div class="field" style="margin-top:14px;"><label>Eyebrow</label><input type="text" id="s-eyebrow" value="${escapeHTML(settings.hero_eyebrow || "")}" /></div>
      <div class="field" style="margin-top:14px;"><label>Title</label><textarea id="s-title" rows="2">${escapeHTML(settings.hero_title || "")}</textarea></div>
      <div class="field" style="margin-top:14px;"><label>Subtitle</label><textarea id="s-subtitle" rows="2">${escapeHTML(settings.hero_subtitle || "")}</textarea></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px;">
        ${[1, 2, 3]
          .map(
            (i) => `
            <div>
              <div class="field"><label>Stat ${i} label</label><input type="text" id="s-stat${i}-label" value="${escapeHTML(settings[`hero_stat_${i}_label`] || "")}" /></div>
              <div class="field" style="margin-top:8px;"><label>Stat ${i} value</label><input type="text" id="s-stat${i}-value" value="${escapeHTML(settings[`hero_stat_${i}_value`] || "")}" /></div>
            </div>`
          )
          .join("")}
      </div>
    </div>

    <div class="card" style="padding:22px;margin-top:20px;">
      <h3 style="font-size:1rem;color:var(--teal-800);">Footer</h3>
      <div class="field" style="margin-top:14px;"><label>Blurb</label><textarea id="s-footer-blurb" rows="2">${escapeHTML(settings.footer_blurb || "")}</textarea></div>
      <div style="margin-top:16px;">
        <label style="font-size:0.85rem;color:var(--teal-800);font-weight:600;">Columns</label>
        <div id="footer-columns-container" style="margin-top:8px;"></div>
        <button type="button" class="btn btn-muted btn-sm" id="add-footer-col" style="margin-top:10px;">+ Add column</button>
      </div>
    </div>

    <button class="btn btn-gold" id="save-settings-btn" style="margin-top:20px;">Save settings</button>
    <p class="error-text" id="settings-save-msg" style="margin-top:10px;"></p>
  `;

  renderFooterEditor();

  document.getElementById("add-footer-col").addEventListener("click", () => {
    footerColumnsState = readColumnsFromDOM();
    footerColumnsState.push({ title: "New column", links: [] });
    renderFooterEditor();
  });

  document.getElementById("save-settings-btn").addEventListener("click", async () => {
    footerColumnsState = readColumnsFromDOM();
    const payload = {
      site_name: document.getElementById("s-site-name").value,
      hero_eyebrow: document.getElementById("s-eyebrow").value,
      hero_title: document.getElementById("s-title").value,
      hero_subtitle: document.getElementById("s-subtitle").value,
      footer_blurb: document.getElementById("s-footer-blurb").value,
      footer_columns: JSON.stringify(footerColumnsState)
    };
    [1, 2, 3].forEach((i) => {
      payload[`hero_stat_${i}_label`] = document.getElementById(`s-stat${i}-label`).value;
      payload[`hero_stat_${i}_value`] = document.getElementById(`s-stat${i}-value`).value;
    });

    const res2 = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const msg = document.getElementById("settings-save-msg");
    if (!res2.ok) {
      msg.style.color = "var(--danger)";
      msg.textContent = "Could not save.";
      return;
    }
    msg.style.color = "var(--success)";
    msg.textContent = "Saved — refresh the site to see it live.";
  });
};
