function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

let currentUser = null;
let threadId = null;

function canModerate() {
  return currentUser && (currentUser.permissions.includes("*") || currentUser.permissions.includes("forums.manage"));
}

function roleBadges(author) {
  if (!author || !author.roles || author.roles.length === 0) return "";
  return author.roles
    .map((r) => `<span class="role-chip" style="color:${escapeHTML(r.color)};font-size:0.65rem;">${escapeHTML(r.name)}</span>`)
    .join(" ");
}

function postHTML(p) {
  const avatar = p.author && p.author.avatarUrl
    ? `<img class="post-avatar" src="${escapeHTML(p.author.avatarUrl)}" alt="" />`
    : `<div class="post-avatar-fallback">${escapeHTML((p.author ? p.author.displayName : "?").slice(0, 2).toUpperCase())}</div>`;

  const canDelete = currentUser && (canModerate() || (p.author && p.author.id === currentUser.id));
  const authorLink = p.author ? `/profile/${p.author.id}` : "#";

  return `
    <div class="post">
      <a href="${authorLink}">${avatar}</a>
      <div style="flex:1;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <a href="${authorLink}" class="post-author" style="text-decoration:none;">${escapeHTML(p.author ? p.author.displayName : "Unknown")}</a>
            ${roleBadges(p.author)}
            <span class="post-time">${new Date(p.createdAt).toLocaleString()}</span>
          </div>
          ${canDelete ? `<button class="btn-ghost-sm" style="color:var(--danger);" data-delete-post="${p.id}">Delete</button>` : ""}
        </div>
        <p class="post-body">${escapeHTML(p.body)}</p>
      </div>
    </div>`;
}

async function load() {
  const root = document.getElementById("thread-root");
  const res = await fetch(`/api/forums/threads/${threadId}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">Thread not found.</div>`;
    return;
  }
  const { thread, posts } = await res.json();
  document.title = `${thread.title} — Historical Campaign Studio`;

  root.innerHTML = `
    <a href="/forum/${thread.categoryId}" class="eyebrow" style="text-decoration:underline;">&larr; Back to category</a>
    <h1 style="margin-top:10px;font-size:1.8rem;color:var(--teal-800);">${thread.pinned ? "📌 " : ""}${thread.locked ? "🔒 " : ""}${escapeHTML(thread.title)}</h1>
    <p style="margin-top:6px;font-size:0.85rem;color:var(--muted);">Started by ${escapeHTML(thread.author ? thread.author.displayName : "Unknown")}</p>

    ${
      canModerate()
        ? `<div style="margin-top:16px;display:flex;gap:8px;">
            <button class="btn btn-muted btn-sm" id="toggle-pin">${thread.pinned ? "Unpin" : "Pin"}</button>
            <button class="btn btn-muted btn-sm" id="toggle-lock">${thread.locked ? "Unlock" : "Lock"}</button>
            <button class="btn btn-danger btn-sm" id="delete-thread">Delete thread</button>
          </div>`
        : ""
    }

    <div class="card" style="margin-top:24px;padding:8px 20px;" id="posts-list">
      ${posts.map(postHTML).join("")}
    </div>

    ${
      currentUser
        ? thread.locked && !canModerate()
          ? `<div class="notice" style="margin-top:20px;">This thread is locked.</div>`
          : `<div class="card form-panel" style="margin-top:20px;">
              <form id="reply-form">
                <div class="field"><label for="reply-body">Reply</label><textarea id="reply-body" name="body" rows="3" required></textarea></div>
                <p class="error-text"></p>
                <button type="submit" class="btn btn-gold" style="margin-top:12px;">Post reply</button>
              </form>
            </div>`
        : `<div class="notice" style="margin-top:20px;"><a href="/login">Sign in with Discord</a> to reply.</div>`
    }
  `;

  const replyForm = document.getElementById("reply-form");
  if (replyForm) {
    replyForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = replyForm.querySelector("button[type=submit]");
      const errorEl = replyForm.querySelector(".error-text");
      btn.disabled = true;
      try {
        const res2 = await fetch(`/api/forums/threads/${threadId}/posts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: new FormData(replyForm).get("body") })
        });
        const data = await res2.json();
        if (!res2.ok) throw new Error(data.error || "Could not post reply.");
        load();
      } catch (err) {
        btn.disabled = false;
        errorEl.textContent = err.message;
      }
    });
  }

  root.querySelectorAll("[data-delete-post]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this post?")) return;
      await fetch(`/api/forums/posts/${btn.dataset.deletePost}`, { method: "DELETE" });
      load();
    });
  });

  const pinBtn = document.getElementById("toggle-pin");
  if (pinBtn) {
    pinBtn.addEventListener("click", async () => {
      await fetch(`/api/forums/threads/${threadId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !thread.pinned })
      });
      load();
    });
  }
  const lockBtn = document.getElementById("toggle-lock");
  if (lockBtn) {
    lockBtn.addEventListener("click", async () => {
      await fetch(`/api/forums/threads/${threadId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locked: !thread.locked })
      });
      load();
    });
  }
  const deleteBtn = document.getElementById("delete-thread");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", async () => {
      if (!confirm("Delete this whole thread?")) return;
      await fetch(`/api/forums/threads/${threadId}`, { method: "DELETE" });
      window.location.href = `/forum/${thread.categoryId}`;
    });
  }
}

document.addEventListener("hcs:session", (e) => {
  currentUser = e.detail.user;
  const pathMatch = window.location.pathname.match(/^\/thread\/(\d+)/);
  threadId = pathMatch ? pathMatch[1] : new URLSearchParams(window.location.search).get("thread");
  if (!threadId) {
    document.getElementById("thread-root").innerHTML = `<div class="empty-state">No thread specified.</div>`;
    return;
  }
  load();
});
