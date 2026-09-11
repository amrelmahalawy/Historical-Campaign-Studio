function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function loadPartial(url, mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  const res = await fetch(url);
  mount.innerHTML = await res.text();
}

function wireMobileMenu() {
  const toggle = document.getElementById("nav-toggle");
  const mobile = document.getElementById("nav-mobile");
  if (!toggle || !mobile) return;
  toggle.addEventListener("click", () => {
    const isOpen = mobile.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function tabHref(tab) {
  if (tab.type === "forum") return "/forum";
  if (tab.type === "org_units") return "/factions";
  if (tab.type === "games") return "/games";
  return `/t/${encodeURIComponent(tab.slug)}`;
}

async function renderDynamicTabs() {
  const desktop = document.getElementById("nav-links");
  const mobile = document.getElementById("nav-links-mobile");
  if (!desktop && !mobile) return;

  try {
    const res = await fetch("/api/tabs");
    const data = await res.json();
    const links = data.tabs
      .map((t) => {
        const icon = t.icon ? `${t.icon} ` : "";
        return `<a href="${tabHref(t)}">${icon}${escapeHTML(t.label)}</a>`;
      })
      .join("");
    if (desktop) desktop.insertAdjacentHTML("beforeend", links);
    if (mobile) mobile.insertAdjacentHTML("beforeend", links);
  } catch {
    // Non-fatal — nav just shows the static links.
  }
}

// ---- Theme -----------------------------------------------------------

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
  localStorage.setItem("hcs-theme", theme);
  document.querySelectorAll("#theme-toggle, #theme-toggle-mobile").forEach((btn) => {
    if (btn.id === "theme-toggle") btn.textContent = theme === "dark" ? "☀️" : "🌙";
  });
}

function wireThemeToggle(signedInUser) {
  const saved = localStorage.getItem("hcs-theme") || (signedInUser && signedInUser.theme) || "light";
  applyTheme(saved);

  const toggle = async () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    if (signedInUser) {
      fetch("/auth/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next })
      }).catch(() => {});
    }
  };
  document.querySelectorAll("#theme-toggle, #theme-toggle-mobile").forEach((btn) => btn.addEventListener("click", toggle));
}

// ---- Notifications -----------------------------------------------------

async function wireNotifications() {
  const slot = document.getElementById("nav-auth-slot");
  if (!slot) return;

  const wrap = document.createElement("div");
  wrap.className = "nav-avatar-wrap";
  wrap.innerHTML = `
    <button class="icon-btn" id="notif-bell" title="Notifications" aria-label="Notifications">🔔</button>
    <div class="notif-dropdown" id="notif-dropdown">
      <div class="notif-header"><strong style="font-size:0.85rem;">Notifications</strong><button class="btn-ghost-sm" id="notif-mark-all">Mark all read</button></div>
      <div id="notif-list"></div>
    </div>
  `;
  slot.prepend(wrap);

  async function load() {
    try {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      const bell = document.getElementById("notif-bell");
      bell.innerHTML = data.unreadCount > 0 ? `🔔<span class="badge-dot"></span>` : "🔔";
      const list = document.getElementById("notif-list");
      list.innerHTML = data.notifications.length
        ? data.notifications
            .map(
              (n) => `
              <div class="notif-item ${n.read ? "" : "unread"}">
                <p class="title">${escapeHTML(n.title)}</p>
                ${n.body ? `<p class="body">${escapeHTML(n.body)}</p>` : ""}
                <p class="time">${new Date(n.createdAt).toLocaleString()}</p>
              </div>`
            )
            .join("")
        : `<div class="notif-empty">Nothing yet.</div>`;
    } catch {
      /* skip */
    }
  }

  document.getElementById("notif-bell").addEventListener("click", async () => {
    const dd = document.getElementById("notif-dropdown");
    dd.classList.toggle("open");
    if (dd.classList.contains("open")) await load();
  });
  document.getElementById("notif-mark-all").addEventListener("click", async (e) => {
    e.stopPropagation();
    await fetch("/api/notifications/read-all", { method: "POST" });
    load();
  });
  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) document.getElementById("notif-dropdown")?.classList.remove("open");
  });

  load();
}

// ---- Auth state --------------------------------------------------------

function renderAuthState(user) {
  const desktopSlot = document.getElementById("nav-auth-slot");
  const mobileSlot = document.getElementById("nav-mobile-auth-slot");

  const loggedOutHTML = `<a href="/login" class="nav-pill">Sign in</a>`;
  const loggedOutMobileHTML = `<a href="/login" class="btn btn-outline btn-full">Sign in</a>`;

  if (!user) {
    if (desktopSlot) desktopSlot.insertAdjacentHTML("beforeend", loggedOutHTML);
    if (mobileSlot) mobileSlot.innerHTML = loggedOutMobileHTML;
    return;
  }

  const name = escapeHTML(user.displayName);
  const avatar = user.avatarUrl
    ? `<img class="nav-pill-avatar" src="${escapeHTML(user.avatarUrl)}" alt="" />`
    : "";
  const dashboardLink =
    user.permissions.includes("*") || user.permissions.includes("dashboard.access")
      ? `<a href="/dashboard" class="btn-ghost-sm" style="color:var(--teal-700);">Dashboard</a>`
      : "";

  if (desktopSlot) {
    desktopSlot.insertAdjacentHTML(
      "beforeend",
      `
      ${dashboardLink}
      <a href="/profile/${user.id}" class="nav-pill">${avatar}${name}</a>
      <button class="btn-ghost-sm" data-logout>Sign out</button>
    `
    );
  }
  if (mobileSlot) {
    mobileSlot.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;padding-top:8px;">
        ${dashboardLink ? `<a href="/dashboard">Dashboard</a>` : ""}
        <a href="/profile/${user.id}">${name} — My profile</a>
        <a href="/account">Account settings</a>
        <button class="btn-ghost-sm" data-logout style="color:var(--danger);text-align:left;">Sign out</button>
      </div>
    `;
  }

  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.location.href = "/auth/logout";
    });
  });

  wireNotifications();
}

async function fetchSession() {
  try {
    const res = await fetch("/auth/session");
    const data = await res.json();
    return data.user;
  } catch {
    return null;
  }
}

// ---- Footer (fully dashboard-editable) ---------------------------------

async function renderFooter() {
  const mount = document.getElementById("footer-dynamic");
  if (!mount) return;
  try {
    const res = await fetch("/api/settings");
    const { settings } = await res.json();
    const columns = JSON.parse(settings.footer_columns || "[]");
    const year = new Date().getFullYear();

    mount.innerHTML = `
      <div class="footer-top">
        <div>
          <p style="font-family:var(--font-display);font-size:1.1rem;color:var(--teal-800);">${escapeHTML(settings.site_name || "Historical Campaign Studio")}</p>
          <p class="footer-blurb">${escapeHTML(settings.footer_blurb || "")}</p>
        </div>
        <div class="footer-cols">
          ${columns
            .map(
              (col) => `
              <div class="footer-col">
                <span class="eyebrow">${escapeHTML(col.title)}</span>
                ${(col.links || [])
                  .map((l) => `<a href="${escapeHTML(l.url)}" ${l.url.startsWith("http") ? 'target="_blank" rel="noreferrer"' : ""}>${escapeHTML(l.label)}</a>`)
                  .join("")}
              </div>`
            )
            .join("")}
        </div>
      </div>
      <p class="footer-legal">All rights reserved &copy; ${year} ${escapeHTML(settings.site_name || "")}.</p>
    `;
  } catch {
    mount.innerHTML = `<p class="footer-legal">© ${new Date().getFullYear()}</p>`;
  }
}

async function initChrome() {
  await loadPartial("/partials/nav.html", "nav-mount");
  await loadPartial("/partials/footer.html", "footer-mount");
  wireMobileMenu();

  await renderDynamicTabs();
  const user = await fetchSession();
  wireThemeToggle(user);
  renderAuthState(user);
  renderFooter();
  document.dispatchEvent(new CustomEvent("hcs:session", { detail: { user } }));
}

document.addEventListener("DOMContentLoaded", initChrome);
