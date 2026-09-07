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
  if (tab.type === "forum") return "/forum.html";
  if (tab.type === "applications") return `/tab.html?slug=${encodeURIComponent(tab.slug)}`;
  return `/tab.html?slug=${encodeURIComponent(tab.slug)}`;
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
    if (mobile) mobile.innerHTML = links;
  } catch {
    // Non-fatal — nav just shows Home.
  }
}

function renderAuthState(user) {
  const desktopSlot = document.getElementById("nav-auth-slot");
  const mobileSlot = document.getElementById("nav-mobile-auth-slot");

  const loggedOutHTML = `<a href="/login.html" class="nav-pill">Sign in</a>`;
  const loggedOutMobileHTML = `<a href="/login.html" class="btn btn-outline btn-full">Sign in</a>`;

  if (!user) {
    if (desktopSlot) desktopSlot.innerHTML = loggedOutHTML;
    if (mobileSlot) mobileSlot.innerHTML = loggedOutMobileHTML;
    return;
  }

  const name = escapeHTML(user.displayName);
  const avatar = user.avatarUrl
    ? `<img class="nav-pill-avatar" src="${escapeHTML(user.avatarUrl)}" alt="" />`
    : "";
  const dashboardLink =
    user.permissions.includes("*") || user.permissions.includes("dashboard.access")
      ? `<a href="/dashboard.html" class="btn-ghost-sm" style="color:var(--teal-700);">Dashboard</a>`
      : "";

  if (desktopSlot) {
    desktopSlot.innerHTML = `
      ${dashboardLink}
      <a href="/account.html" class="nav-pill">${avatar}${name}</a>
      <button class="btn-ghost-sm" data-logout>Sign out</button>
    `;
  }
  if (mobileSlot) {
    mobileSlot.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;padding-top:8px;">
        ${dashboardLink ? `<a href="/dashboard.html">Dashboard</a>` : ""}
        <a href="/account.html">${name} — My account</a>
        <button class="btn-ghost-sm" data-logout style="color:var(--danger);text-align:left;">Sign out</button>
      </div>
    `;
  }

  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.location.href = "/auth/logout";
    });
  });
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

async function initChrome() {
  await loadPartial("/partials/nav.html", "nav-mount");
  await loadPartial("/partials/footer.html", "footer-mount");
  wireMobileMenu();
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  await renderDynamicTabs();
  const user = await fetchSession();
  renderAuthState(user);
  document.dispatchEvent(new CustomEvent("hcs:session", { detail: { user } }));
}

document.addEventListener("DOMContentLoaded", initChrome);
