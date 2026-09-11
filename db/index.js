const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");
const { ALL_PERMISSIONS } = require("../lib/permissions");
const migrate = require("./migrate");

const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = new Database(path.join(dataDir, "hcs.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
db.exec(schema);
migrate(db);

const DEFAULT_SETTINGS = {
  site_name: "Historical Campaign Studio",
  hero_eyebrow: "HISTORICAL CAMPAIGN STUDIO",
  hero_title: "An independent studio staging the Second World War inside Roblox.",
  hero_subtitle:
    "We build combat experiences where the history is researched, the divisions are real, and the community runs the front line.",
  hero_stat_1_label: "Founded",
  hero_stat_1_value: "2024",
  hero_stat_2_label: "Full-time staff",
  hero_stat_2_value: "9",
  hero_stat_3_label: "Flagship title",
  hero_stat_3_value: "Pacific War",
  footer_blurb: "An independent Roblox game studio building historically grounded WWII experiences, founded 2024.",
  footer_columns: JSON.stringify([
    {
      title: "Studio",
      links: [
        { label: "Players", url: "/players" },
        { label: "Factions", url: "/factions" },
        { label: "Games", url: "/games" }
      ]
    },
    {
      title: "Legal",
      links: [
        { label: "Community Rules", url: "/p/rules" },
        { label: "Privacy Policy", url: "/p/privacy" },
        { label: "Terms of Service", url: "/p/terms" }
      ]
    },
    { title: "Elsewhere", links: [{ label: "Discord", url: "https://discord.com/invite/Ddm9eU9zVz" }] }
  ]),
  default_theme: "light"
};

function seed() {
  const roleCount = db.prepare("SELECT COUNT(*) AS n FROM roles").get().n;
  if (roleCount === 0) {
    db.prepare("INSERT INTO roles (name, color, permissions, position) VALUES (?, ?, ?, ?)").run(
      "Owner",
      "#DDC312",
      JSON.stringify(ALL_PERMISSIONS),
      255
    );
  } else {
    // Self-healing: if new permission keys were added in an update, make
    // sure the (pre-existing) Owner role picks them up automatically
    // instead of silently missing new dashboard sections.
    db.prepare("UPDATE roles SET permissions = ? WHERE name = 'Owner'").run(JSON.stringify(ALL_PERMISSIONS));
  }

  const categoryCount = db.prepare("SELECT COUNT(*) AS n FROM forum_categories").get().n;
  if (categoryCount === 0) {
    db.prepare("INSERT INTO forum_categories (name, description, position) VALUES (?, ?, ?)").run(
      "General",
      "General discussion for the studio and community.",
      0
    );
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const exists = db.prepare("SELECT 1 FROM site_settings WHERE key = ?").get(key);
    if (!exists) db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?)").run(key, value);
  }

  const pageCount = db.prepare("SELECT COUNT(*) AS n FROM pages").get().n;
  if (pageCount === 0) {
    const insertPage = db.prepare(
      `INSERT INTO pages (slug, title, is_home, visibility, position) VALUES (?, ?, ?, 'public', ?)`
    );
    const homeId = insertPage.run("home", "Home", 1, 0).lastInsertRowid;
    const rulesId = insertPage.run("rules", "Community Rules", 0, 1).lastInsertRowid;
    const privacyId = insertPage.run("privacy", "Privacy Policy", 0, 2).lastInsertRowid;
    const termsId = insertPage.run("terms", "Terms of Service", 0, 3).lastInsertRowid;

    const insertBlock = db.prepare(
      "INSERT INTO page_blocks (page_id, type, content, position) VALUES (?, ?, ?, ?)"
    );
    insertBlock.run(
      homeId,
      "card_grid",
      JSON.stringify({
        heading: "Five commitments behind everything we ship.",
        eyebrow: "Mission",
        cards: [
          { title: "Authenticity", body: "Weapons, vehicles, and uniforms modeled against the historical record." },
          { title: "Gameplay", body: "Balanced modes that reward coordination, tuned by players who actually play them." },
          { title: "Community", body: "Divisions, ranks, and events for people who want a second home." },
          { title: "Technical excellence", body: "Pushing Roblox's engine for lighting, sound, and scale." },
          { title: "Monetization", body: "A fair economy — cosmetics and convenience, never wins." }
        ]
      }),
      0
    );

    insertBlock.run(
      rulesId,
      "text",
      JSON.stringify({
        html: "<p>Rules haven't been written yet — edit this page from the dashboard's Pages panel.</p>"
      }),
      0
    );
    insertBlock.run(
      privacyId,
      "text",
      JSON.stringify({
        html: "<p>We store the account info you link (Discord/Google/Roblox username and avatar), what you post, and anything you submit in an application. It's used to run this site and community — nothing is sold. Edit this page from the dashboard to add your actual policy.</p>"
      }),
      0
    );
    insertBlock.run(
      termsId,
      "text",
      JSON.stringify({
        html: "<p>Placeholder terms — edit this page from the dashboard's Pages panel before relying on it.</p>"
      }),
      0
    );
  }

  const tabCount = db.prepare("SELECT COUNT(*) AS n FROM tabs").get().n;
  if (tabCount === 0) {
    const insertTab = db.prepare(
      `INSERT INTO tabs (slug, label, icon, type, content, visibility, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insertTab.run("announcements", "Announcements", "\uD83D\uDCE2", "announcements", null, "members", 0);
    insertTab.run("factions", "Factions", "\uD83C\uDF10", "org_units", null, "public", 1);
    insertTab.run("forums", "Forums", "\uD83D\uDCAC", "forum", null, "members", 2);
    insertTab.run("games", "Games", "\uD83C\uDFAE", "games", null, "public", 3);
  }

  const orgCount = db.prepare("SELECT COUNT(*) AS n FROM org_units").get().n;
  if (orgCount === 0) {
    const insertUnit = db.prepare(
      `INSERT INTO org_units (parent_id, name, slug, unit_type, description, banner_color, position) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const alliedId = insertUnit.run(
      null,
      "Allied Power",
      "allied-power",
      "Faction",
      "The coalition holding the line across every theater HCS runs a campaign in.",
      "#1C4E5D",
      0
    ).lastInsertRowid;
    insertUnit.run(
      alliedId,
      "United States",
      "united-states",
      "Nation",
      "US forces across the Pacific and European theaters.",
      "#2a6478",
      0
    );
    insertUnit.run(null, "Axis Powers", "axis-powers", "Faction", "The opposing coalition.", "#4a2020", 1);
    insertUnit.run(null, "Civilians", "civilians", "Faction", "Non-combatant roleplay and support roles.", "#5c7178", 2);
  }

  const gameCount = db.prepare("SELECT COUNT(*) AS n FROM games").get().n;
  if (gameCount === 0) {
    const gameId = db
      .prepare(
        "INSERT INTO games (title, slug, description, roblox_url, banner_color, position) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(
        "The Pacific War",
        "the-pacific-war",
        "Our debut release — a squad-based Pacific-theater shooter.",
        "https://www.roblox.com/groups/33890204/Extreme-Campaign-Studio",
        "#1C4E5D",
        0
      ).lastInsertRowid;
    db.prepare("INSERT INTO game_news (game_id, title, body) VALUES (?, ?, ?)").run(
      gameId,
      "Welcome to The Pacific War",
      "This is where update notes and news for this title will show up. Post real news from the dashboard's Games panel."
    );
  }
}

seed();

module.exports = db;
