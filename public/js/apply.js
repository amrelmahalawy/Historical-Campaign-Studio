function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function fieldHTML(field) {
  const id = `f-${field.name.replace(/\s+/g, "-").toLowerCase()}`;
  if (field.type === "textarea") {
    return `<div class="field" style="margin-top:18px;"><label for="${id}">${escapeHTML(field.label)}</label><textarea id="${id}" name="${escapeHTML(field.name)}" rows="4" required></textarea></div>`;
  }
  if (field.type === "select") {
    const options = (field.options || []).map((o) => `<option>${escapeHTML(o)}</option>`).join("");
    return `<div class="field" style="margin-top:18px;"><label for="${id}">${escapeHTML(field.label)}</label><select id="${id}" name="${escapeHTML(field.name)}" required><option value="" disabled selected>Choose one</option>${options}</select></div>`;
  }
  return `<div class="field" style="margin-top:18px;"><label for="${id}">${escapeHTML(field.label)}</label><input id="${id}" name="${escapeHTML(field.name)}" type="text" required /></div>`;
}

async function init() {
  const root = document.getElementById("apply-root");
  const match = window.location.pathname.match(/^\/apply\/(\d+)/);
  const formId = match ? match[1] : null;
  if (!formId) {
    root.innerHTML = `<div class="empty-state">No form specified.</div>`;
    return;
  }

  const res = await fetch(`/api/applications/forms/${formId}`);
  if (!res.ok) {
    root.innerHTML = `<div class="empty-state">That form is no longer available.</div>`;
    return;
  }
  const { form } = await res.json();
  document.title = `${form.title} — Historical Campaign Studio`;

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
      const submitRes = await fetch(`/api/applications/forms/${formId}/submit`, {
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
      if (err.message.toLowerCase().includes("sign in required")) {
        errorEl.innerHTML = `You need to <a href="/login">sign in with Discord</a> first.`;
      } else {
        errorEl.textContent = err.message;
      }
    }
  });
}

init();
