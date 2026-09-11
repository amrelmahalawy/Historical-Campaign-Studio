function medalModalHTML() {
  return `
    <h3>New medal type</h3>
    <form id="medal-form">
      <div class="modal-field"><label for="m-name">Name</label><input id="m-name" type="text" required /></div>
      <div class="modal-field"><label for="m-description">Description</label><textarea id="m-description" rows="2"></textarea></div>
      <div class="modal-field"><label for="m-icon">Icon (emoji)</label><input id="m-icon" type="text" placeholder="⭐" value="⭐" /></div>
      <div class="modal-field">
        <label for="m-color">Color</label>
        <div class="color-field">
          <input type="color" id="m-color" class="color-swatch" value="#DDC312" />
          <input type="text" id="m-color-text" value="#DDC312" style="flex:1;" />
        </div>
      </div>
      <p class="error-text"></p>
      <div class="modal-actions">
        <button type="button" class="btn btn-muted" id="modal-cancel">Cancel</button>
        <button type="submit" class="btn btn-gold">Create medal</button>
      </div>
    </form>
  `;
}

window.dashboardPanels.career = async function careerPanel() {
  const panel = document.querySelector('[data-panel="career"]');
  panel.innerHTML = `<p class="eyebrow">Loading…</p>`;

  const res = await fetch("/api/members/medals/catalog");
  const { medals } = await res.json();

  panel.innerHTML = `
    <div class="dash-section-head">
      <div>
        <h2>Career & medals</h2>
        <p>Manage the medal catalog here. Award or revoke medals and warnings from a member's profile page — every profile has a staff panel if you hold career.manage.</p>
      </div>
      <button class="btn btn-gold" id="new-medal-btn">+ New medal</button>
    </div>
    ${
      medals.length === 0
        ? `<div class="empty-state">No medal types yet.</div>`
        : `<div class="grid grid-3">
            ${medals
              .map(
                (m) => `
                <div class="card" style="padding:18px;">
                  <span class="medal-badge" style="border-color:${escapeHTML(m.color)};color:${escapeHTML(m.color)};">${m.icon || "⭐"} ${escapeHTML(m.name)}</span>
                  <p style="font-size:0.82rem;color:var(--muted);margin-top:10px;">${escapeHTML(m.description || "")}</p>
                  <button class="btn btn-danger btn-sm" style="margin-top:12px;" data-delete="${m.id}">Delete</button>
                </div>`
              )
              .join("")}
          </div>`
    }
  `;

  document.getElementById("new-medal-btn").addEventListener("click", () => {
    openModal(medalModalHTML());
    document.getElementById("modal-cancel").addEventListener("click", closeModal);
    const colorPicker = document.getElementById("m-color");
    const colorText = document.getElementById("m-color-text");
    colorPicker.addEventListener("input", () => (colorText.value = colorPicker.value));

    document.getElementById("medal-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const res2 = await fetch("/api/members/medals/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById("m-name").value,
          description: document.getElementById("m-description").value,
          icon: document.getElementById("m-icon").value,
          color: colorText.value
        })
      });
      const data = await res2.json();
      if (!res2.ok) {
        ev.target.querySelector(".error-text").textContent = data.error || "Something went wrong.";
        return;
      }
      closeModal();
      window.dashboardPanels.career();
    });
  });

  panel.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this medal type? It will be removed from anyone who has it.")) return;
      await fetch(`/api/members/medals/catalog/${btn.dataset.delete}`, { method: "DELETE" });
      window.dashboardPanels.career();
    });
  });
};
