async function loadHero() {
  try {
    const res = await fetch("/api/settings");
    const { settings } = await res.json();
    document.getElementById("hero-eyebrow").textContent = settings.hero_eyebrow || "";
    document.getElementById("hero-title").textContent = settings.hero_title || "";
    document.getElementById("hero-subtitle").textContent = settings.hero_subtitle || "";
    document.title = settings.site_name || document.title;
    const navTitle = document.getElementById("nav-site-title");
    if (navTitle) navTitle.textContent = settings.site_name || "";

    const stats = document.getElementById("hero-stats");
    stats.innerHTML = [1, 2, 3]
      .map((i) => {
        const label = settings[`hero_stat_${i}_label`];
        const value = settings[`hero_stat_${i}_value`];
        return label && value ? `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>` : "";
      })
      .join("");
  } catch {
    document.getElementById("hero-title").textContent = "Historical Campaign Studio";
  }
}

function renderCTAs(user) {
  const ctas = document.getElementById("hero-ctas");
  if (user) {
    ctas.innerHTML = `
      <a href="/profile/${user.id}" class="btn btn-gold">Go to your profile</a>
      <a href="#home-blocks" class="btn btn-outline" style="border-color:rgba(255,255,255,0.4);color:#fff;">Learn more</a>
    `;
  } else {
    ctas.innerHTML = `
      <a href="/login" class="btn btn-gold">Sign in to get started</a>
      <a href="#home-blocks" class="btn btn-outline" style="border-color:rgba(255,255,255,0.4);color:#fff;">Learn more</a>
    `;
  }
}

async function loadHomeBlocks() {
  try {
    const res = await fetch("/api/pages/home");
    const { page } = await res.json();
    document.getElementById("home-blocks").innerHTML = renderBlocks(page.blocks);
  } catch {
    /* no home content configured yet */
  }
}

async function loadAnnouncementsPreview() {
  const panel = document.getElementById("signed-in-panel");
  const preview = document.getElementById("announcements-preview");
  try {
    const res = await fetch("/api/announcements");
    const data = await res.json();
    const pinned = data.announcements.filter((a) => a.pinned).slice(0, 3);
    const list = pinned.length ? pinned : data.announcements.slice(0, 3);
    if (list.length === 0) {
      preview.innerHTML = `<div class="empty-state">No announcements yet.</div>`;
    } else {
      preview.innerHTML = list
        .map(
          (a) => `
          <div class="card" style="padding:18px 20px;margin-bottom:12px;">
            <p style="font-weight:600;color:var(--teal-800);">${a.pinned ? "📌 " : ""}${escapeHTML(a.title)}</p>
            <p style="font-size:0.88rem;color:var(--ink);margin-top:6px;">${escapeHTML(a.body)}</p>
          </div>`
        )
        .join("");
    }
    panel.style.display = "block";
  } catch {
    /* skip preview on failure */
  }
}

loadHero();
loadHomeBlocks();

document.addEventListener("hcs:session", (e) => {
  renderCTAs(e.detail.user);
  if (e.detail.user) loadAnnouncementsPreview();
});
