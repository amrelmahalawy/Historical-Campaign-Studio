window.dashboardPanels = {};
window.currentDashUser = null;

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function hasAnyPermission(user, keys) {
  if (!user) return false;
  if (user.permissions.includes("*")) return true;
  return keys.some((k) => user.permissions.includes(k));
}

function openModal(html) {
  document.getElementById("modal-content").innerHTML = html;
  document.getElementById("modal-backdrop").classList.add("open");
}
function closeModal() {
  document.getElementById("modal-backdrop").classList.remove("open");
  document.getElementById("modal-content").innerHTML = "";
}
document.getElementById("modal-backdrop").addEventListener("click", (e) => {
  if (e.target.id === "modal-backdrop") closeModal();
});

const PANEL_LABELS = {
  overview: "Overview",
  tabs: "Site tabs",
  announcements: "Announcements",
  forums: "Forums",
  applications: "Applications",
  roles: "Roles",
  users: "Members"
};

function activatePanel(name) {
  document.querySelectorAll(".dash-panel").forEach((p) => p.classList.toggle("active", p.dataset.panel === name));
  document.querySelectorAll("[data-panel-link]").forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.panelLink === name)
  );
  document.getElementById("dash-topbar-title").textContent = PANEL_LABELS[name] || name;
  document.getElementById("dash-sidebar").classList.remove("open");

  if (typeof window.dashboardPanels[name] === "function") {
    window.dashboardPanels[name](window.currentDashUser);
  }
}

function currentAllowedPanels(user) {
  const items = document.querySelectorAll("[data-panel-link]");
  const allowed = [];
  items.forEach((btn) => {
    const requires = btn.dataset.requires;
    const ok = !requires || hasAnyPermission(user, requires.split(","));
    btn.style.display = ok ? "" : "none";
    if (ok) allowed.push(btn.dataset.panelLink);
  });
  return allowed;
}

function initRouting(user) {
  const allowed = currentAllowedPanels(user);

  document.querySelectorAll("[data-panel-link]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.location.hash = btn.dataset.panelLink;
    });
  });

  window.addEventListener("hashchange", () => {
    const name = window.location.hash.replace("#", "") || "overview";
    activatePanel(allowed.includes(name) ? name : allowed[0]);
  });

  const initial = window.location.hash.replace("#", "") || "overview";
  activatePanel(allowed.includes(initial) ? initial : allowed[0]);

  document.getElementById("dash-mobile-toggle").addEventListener("click", () => {
    document.getElementById("dash-sidebar").classList.toggle("open");
  });
}

async function boot() {
  const res = await fetch("/auth/session");
  const { user } = await res.json();

  if (!user || !hasAnyPermission(user, ["dashboard.access"])) {
    document.getElementById("dash-blocked").style.display = "block";
    return;
  }

  window.currentDashUser = user;
  document.getElementById("dash-shell").style.display = "flex";
  initRouting(user);
}

document.addEventListener("DOMContentLoaded", boot);
