// Runs once per boot, after schema.sql. Every step checks whether it's
// already been applied before doing anything, so this is safe to run
// against a brand-new database or one that already has real data in it.

function columnExists(db, table, column) {
  return db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .some((c) => c.name === column);
}

function addColumnIfMissing(db, table, column, definition) {
  if (!columnExists(db, table, column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function migrateTabsTable(db) {
  // The original `tabs` table has a CHECK constraint limiting `type` to
  // ('custom','announcements','forum','applications') and has no page_id
  // column. SQLite can't drop a CHECK constraint or widen it with ALTER
  // TABLE, so we recreate the table if it's still in the old shape.
  if (columnExists(db, "tabs", "page_id")) return;

  db.exec(`
    CREATE TABLE tabs_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL,
      icon TEXT,
      type TEXT NOT NULL,
      content TEXT,
      page_id INTEGER REFERENCES pages(id) ON DELETE SET NULL,
      application_form_id INTEGER REFERENCES application_forms(id) ON DELETE SET NULL,
      visibility TEXT NOT NULL DEFAULT 'members' CHECK (visibility IN ('public', 'members', 'role')),
      required_role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL,
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    INSERT INTO tabs_new (id, slug, label, icon, type, content, application_form_id, visibility, required_role_id, position, created_at)
    SELECT id, slug, label, icon, type, content, application_form_id, visibility, required_role_id, position, created_at FROM tabs;

    DROP TABLE tabs;
    ALTER TABLE tabs_new RENAME TO tabs;
  `);
}

function migrate(db) {
  // roles: scope a role's permissions to one org unit (and its
  // descendants) instead of the whole site. NULL = global, unscoped.
  addColumnIfMissing(db, "roles", "scope_org_unit_id", "INTEGER REFERENCES org_units(id) ON DELETE SET NULL");

  // forum_threads: lightweight tagging, JSON array of strings.
  addColumnIfMissing(db, "forum_threads", "tags", "TEXT NOT NULL DEFAULT '[]'");

  // application_forms: optionally tie a form to a specific org unit
  // (e.g. this form is the 82nd Airborne's recruitment form).
  addColumnIfMissing(db, "application_forms", "org_unit_id", "INTEGER REFERENCES org_units(id) ON DELETE SET NULL");

  // users: theme preference, persisted so it follows them across devices.
  addColumnIfMissing(db, "users", "theme", "TEXT NOT NULL DEFAULT 'light'");

  migrateTabsTable(db);
}

module.exports = migrate;
