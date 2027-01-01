// One-time import of the old Express app's SQLite data into Neon Postgres.
// Keeps every id, so profile links (/profile/42) keep working.
//
//   npm run db:import                 # reads data/hcs.sqlite
//   npm run db:import -- path/to.db
//
// Refuses to run if Postgres already has users, so it can't double-import.
// Old login sessions are NOT imported: everyone signs in again once.
import { existsSync } from "node:fs";
import Database from "better-sqlite3";
import pg from "pg";
import { loadEnv } from "./env.mjs";
import { runMigrations } from "./run-migrations.mjs";
import { seed } from "./seed.mjs";
import { ALL_PERMISSIONS } from "./permissions.mjs";

loadEnv();
const file = process.argv[2] || "data/hcs.sqlite";
if (!existsSync(file)) {
  console.error(`No SQLite file at ${file}.`);
  process.exit(1);
}
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL_UNPOOLED is not set.");
  process.exit(1);
}

const sqlite = new Database(file, { readonly: true, fileMustExist: true });
const client = new pg.Client({ connectionString: url });
await client.connect();

const ts = (v) => (v ? new Date(String(v).includes("T") ? v : String(v).replace(" ", "T") + "Z") : new Date());
const bool = (v) => v === 1 || v === true || v === "1";
const json = (v, fallback) => {
  try {
    return JSON.stringify(v ? JSON.parse(v) : fallback);
  } catch {
    return JSON.stringify(fallback);
  }
};
const vis = (v) => (["public", "members", "role"].includes(v) ? v : "public");

/** Small HTML → Markdown converter for the old "trusted HTML" text blocks. */
function htmlToMarkdown(html) {
  if (!html) return "";
  return String(html)
    .replace(/\r/g, "")
    .replace(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi, "\n\n## $1\n\n")
    .replace(/<h[3-6][^>]*>([\s\S]*?)<\/h[3-6]>/gi, "\n\n### $1\n\n")
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, "**$2**")
    .replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, "*$2*")
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
    .replace(/<br\s*\/?>/gi, "  \n")
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function rows(table) {
  try {
    return sqlite.prepare(`SELECT * FROM ${table}`).all();
  } catch {
    console.log(`  (no ${table} table in the old database — skipped)`);
    return [];
  }
}

async function insert(table, columns, values) {
  const params = columns.map((_, i) => `$${i + 1}`).join(", ");
  await client.query(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${params})`, values);
}

async function copy(table, map) {
  const list = rows(table);
  for (const r of list) {
    const obj = map(r);
    if (!obj) continue;
    await insert(table, Object.keys(obj), Object.values(obj));
  }
  console.log(`  ${table}: ${list.length}`);
}

try {
  await runMigrations(client);
  const existing = (await client.query("SELECT COUNT(*)::int AS n FROM users")).rows[0].n;
  if (existing > 0) {
    console.error("Postgres already has users — refusing to import twice.");
    process.exit(1);
  }

  await client.query("BEGIN");
  // Clear seeded defaults so the old site's own content replaces them.
  await client.query(`TRUNCATE game_releases, games, forum_posts, forum_threads,
    forum_categories, org_units, roles, site_settings RESTART IDENTITY CASCADE`);

  console.log("Importing:");
  await copy("users", (r) => ({
    id: r.id,
    display_name: r.display_name,
    avatar_url: r.avatar_url,
    is_owner: bool(r.is_owner),
    theme: r.theme === "dark" ? "dark" : "light",
    created_at: ts(r.created_at)
  }));
  await copy("linked_accounts", (r) => ({
    id: r.id,
    user_id: r.user_id,
    provider: r.provider,
    provider_account_id: r.provider_account_id,
    username: r.username,
    avatar_url: r.avatar_url,
    label: r.label,
    linked_at: ts(r.linked_at)
  }));
  // Parents before children so the self-referencing FK is satisfied.
  const units = rows("org_units").sort((a, b) => (a.parent_id ? 1 : 0) - (b.parent_id ? 1 : 0) || a.id - b.id);
  const placed = new Set();
  while (placed.size < units.length) {
    const before = placed.size;
    for (const u of units) {
      if (placed.has(u.id) || (u.parent_id && !placed.has(u.parent_id))) continue;
      await insert(
        "org_units",
        ["id", "parent_id", "name", "slug", "unit_type", "description", "roblox_group_url", "banner_color", "position", "created_at"],
        [u.id, u.parent_id, u.name, u.slug, u.unit_type || "Division", u.description, u.roblox_group_url, u.banner_color || "#1C4E5D", u.position || 0, ts(u.created_at)]
      );
      placed.add(u.id);
    }
    if (placed.size === before) break; // orphaned rows; skip them
  }
  console.log(`  org_units: ${placed.size}`);
  await copy("roles", (r) => {
    const isOwnerRole = r.name === "Owner";
    let perms = [];
    try {
      perms = JSON.parse(r.permissions || "[]").filter((p) => ALL_PERMISSIONS.includes(p));
    } catch {}
    return {
      id: r.id,
      name: r.name,
      color: /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : "#2F5D6E",
      permissions: JSON.stringify(isOwnerRole ? ALL_PERMISSIONS : perms),
      position: Math.max(0, Math.min(255, Number(r.position) || 0)),
      scope_org_unit_id: placed.has(r.scope_org_unit_id) ? r.scope_org_unit_id : null,
      is_system: isOwnerRole,
      created_at: ts(r.created_at)
    };
  });
  await copy("user_roles", (r) => ({ user_id: r.user_id, role_id: r.role_id }));
  await copy("org_unit_staff", (r) => ({ id: r.id, org_unit_id: r.org_unit_id, user_id: r.user_id, title: r.title, position: r.position || 0 }));
  await copy("member_org_units", (r) => ({ id: r.id, user_id: r.user_id, org_unit_id: r.org_unit_id, joined_at: ts(r.joined_at) }));
  await copy("member_org_history", (r) => ({
    id: r.id,
    user_id: r.user_id,
    org_unit_id: placed.has(r.org_unit_id) ? r.org_unit_id : null,
    org_unit_name_snapshot: r.org_unit_name_snapshot,
    event_type: r.event_type,
    note: r.note,
    recorded_by: r.recorded_by,
    created_at: ts(r.created_at)
  }));
  await copy("member_warnings", (r) => ({ id: r.id, user_id: r.user_id, reason: r.reason, issued_by: r.issued_by, created_at: ts(r.created_at) }));
  await copy("medals", (r) => ({ id: r.id, name: r.name, description: r.description, icon: r.icon, color: r.color || "#D99A1E", created_at: ts(r.created_at) }));
  await copy("member_medals", (r) => ({ id: r.id, user_id: r.user_id, medal_id: r.medal_id, note: r.note, citation: r.note, awarded_by: r.awarded_by, awarded_at: ts(r.awarded_at) }));
  await copy("member_stats", (r) => ({
    user_id: r.user_id,
    kills: r.kills,
    deaths: r.deaths,
    assists: r.assists,
    wins: r.wins,
    losses: r.losses,
    playtime_minutes: r.playtime_minutes,
    updated_at: ts(r.updated_at)
  }));
  await copy("audit_log", (r) => ({
    id: r.id,
    actor_user_id: r.actor_user_id,
    action: r.action,
    target_type: r.target_type,
    target_id: r.target_id,
    details: r.details ? json(r.details, null) : null,
    created_at: ts(r.created_at)
  }));
  await copy("notifications", (r) => ({
    id: r.id,
    user_id: r.user_id,
    type: r.type,
    title: r.title,
    body: r.body,
    link: r.link,
    read: bool(r.read),
    created_at: ts(r.created_at)
  }));
  await copy("site_settings", (r) => ({ key: r.key, value: r.value }));
  // The page builder is gone: Rules, Privacy and Terms keep their text as Markdown settings.
  const oldPages = new Map(rows("pages").map((p) => [p.id, p.slug]));
  const pageText = new Map();
  for (const b of rows("page_blocks").sort((x, y) => (x.position || 0) - (y.position || 0) || x.id - y.id)) {
    const slug = oldPages.get(b.page_id);
    if (b.type !== "text" || !["rules", "privacy", "terms"].includes(slug)) continue;
    let content = {};
    try {
      content = JSON.parse(b.content || "{}");
    } catch {}
    const md = htmlToMarkdown(content.html);
    if (md) pageText.set(slug, [...(pageText.get(slug) ?? []), md]);
  }
  for (const [slug, parts] of pageText) {
    await client.query(
      "INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
      [`page_${slug}`, parts.join("\n\n")]
    );
  }
  console.log(`  fixed pages: ${pageText.size}`);
  await copy("games", (r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    description: r.description,
    roblox_url: r.roblox_url,
    banner_color: r.banner_color || "#1C4E5D",
    position: r.position || 0,
    created_at: ts(r.created_at)
  }));
  // The old game_news rows become published devlogs (slug matches migration 003).
  {
    const news = rows("game_news");
    for (const r of news) {
      const kebab = String(r.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50).replace(/-+$/g, "");
      await insert(
        "game_releases",
        ["game_id", "kind", "title", "slug", "body", "draft", "published_at", "author_user_id"],
        [r.game_id, "devlog", r.title, `${kebab || "entry"}-${r.id}`, r.body, false, ts(r.published_at), r.author_user_id]
      );
    }
    console.log(`  game_news -> game_releases: ${news.length}`);
  }
  await copy("announcements", (r) => ({ id: r.id, title: r.title, body: r.body, pinned: bool(r.pinned), author_user_id: r.author_user_id, created_at: ts(r.created_at) }));
  await copy("forum_categories", (r) => ({ id: r.id, name: r.name, description: r.description, position: r.position || 0, created_at: ts(r.created_at) }));
  await copy("forum_threads", (r) => ({
    id: r.id,
    category_id: r.category_id,
    title: r.title,
    author_user_id: r.author_user_id,
    pinned: bool(r.pinned),
    locked: bool(r.locked),
    tags: json(r.tags, []),
    created_at: ts(r.created_at),
    last_post_at: ts(r.created_at)
  }));
  await copy("forum_posts", (r) => ({ id: r.id, thread_id: r.thread_id, author_user_id: r.author_user_id, body: r.body, created_at: ts(r.created_at) }));
  await client.query(
    "UPDATE forum_threads t SET last_post_at = p.latest FROM (SELECT thread_id, MAX(created_at) AS latest FROM forum_posts GROUP BY thread_id) p WHERE p.thread_id = t.id"
  );
  await copy("application_forms", (r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    fields: json(r.fields, []),
    status: r.status === "closed" ? "closed" : "open",
    org_unit_id: placed.has(r.org_unit_id) ? r.org_unit_id : null,
    created_by: r.created_by,
    created_at: ts(r.created_at)
  }));
  await copy("application_submissions", (r) => ({
    id: r.id,
    form_id: r.form_id,
    user_id: r.user_id,
    answers: json(r.answers, {}),
    status: r.status,
    reviewer_id: r.reviewer_id,
    reviewed_at: r.reviewed_at ? ts(r.reviewed_at) : null,
    created_at: ts(r.created_at)
  }));

  // Move each identity sequence past the imported ids.
  const { rows: idTables } = await client.query(
    `SELECT table_name FROM information_schema.columns
     WHERE table_schema = 'public' AND column_name = 'id' AND is_identity = 'YES'`
  );
  for (const { table_name } of idTables) {
    await client.query(
      `SELECT setval(pg_get_serial_sequence('${table_name}', 'id'), COALESCE((SELECT MAX(id) FROM ${table_name}), 0) + 1, false)`
    );
  }

  await client.query("COMMIT");
  await seed(client); // fills anything the old database didn't have (e.g. new settings)
  console.log("Import finished. Everyone will need to sign in again.");
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("Import failed, nothing was changed:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
  sqlite.close();
}
