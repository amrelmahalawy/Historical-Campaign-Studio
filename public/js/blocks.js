function renderBlocks(blocks) {
  return blocks
    .map((b) => {
      const c = b.content || {};
      switch (b.type) {
        case "heading":
          return `<h2 class="block-heading">${escapeHTML(c.text || "")}</h2>`;
        case "text":
          // Trusted admin-authored HTML — see the README's note on this.
          return `<div class="block-text">${c.html || ""}</div>`;
        case "image":
          return `<div class="block-image">
            <img src="${escapeHTML(c.url || "")}" alt="${escapeHTML(c.alt || "")}" />
            ${c.caption ? `<p class="caption">${escapeHTML(c.caption)}</p>` : ""}
          </div>`;
        case "button":
          return `<div class="block-button"><a class="btn ${c.style === "outline" ? "btn-outline" : "btn-gold"}" href="${escapeHTML(c.url || "#")}">${escapeHTML(c.label || "Button")}</a></div>`;
        case "divider":
          return `<div class="block-divider"></div>`;
        case "card_grid":
          return `
            <div style="margin-top:24px;">
              ${c.eyebrow ? `<p class="eyebrow">${escapeHTML(c.eyebrow)}</p>` : ""}
              ${c.heading ? `<h2 class="block-heading" style="margin-top:8px;">${escapeHTML(c.heading)}</h2>` : ""}
              <div class="grid grid-3">
                ${(c.cards || [])
                  .map(
                    (card) => `
                    <div class="card pillar">
                      <h3 class="card-title">${escapeHTML(card.title || "")}</h3>
                      <p class="card-body">${escapeHTML(card.body || "")}</p>
                    </div>`
                  )
                  .join("")}
              </div>
            </div>`;
        default:
          return "";
      }
    })
    .join("");
}
