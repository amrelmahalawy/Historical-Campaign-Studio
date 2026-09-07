const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");
const { ALL_PERMISSIONS } = require("../lib/permissions");

const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = new Database(path.join(dataDir, "hcs.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
db.exec(schema);

function seed() {
  const roleCount = db.prepare("SELECT COUNT(*) AS n FROM roles").get().n;
  if (roleCount === 0) {
    db.prepare(
      "INSERT INTO roles (name, color, permissions, position) VALUES (?, ?, ?, ?)"
    ).run("Owner", "#DDC312", JSON.stringify(ALL_PERMISSIONS), 100);
  }

  const categoryCount = db.prepare("SELECT COUNT(*) AS n FROM forum_categories").get().n;
  if (categoryCount === 0) {
    db.prepare("INSERT INTO forum_categories (name, description, position) VALUES (?, ?, ?)").run(
      "General",
      "General discussion for the studio and community.",
      0
    );
  }

  const tabCount = db.prepare("SELECT COUNT(*) AS n FROM tabs").get().n;
  if (tabCount === 0) {
    const insertTab = db.prepare(
      `INSERT INTO tabs (slug, label, icon, type, content, visibility, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insertTab.run(
      "announcements",
      "Announcements",
      "\uD83D\uDCE2",
      "announcements",
      null,
      "members",
      0
    );
    insertTab.run("forums", "Forums", "\uD83D\uDCAC", "forum", null, "members", 1);
  }
}

seed();

module.exports = db;
