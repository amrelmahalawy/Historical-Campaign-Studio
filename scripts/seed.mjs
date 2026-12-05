// Default content for a fresh database. Every block only inserts into an
// empty table, so this is safe to run after an import of real data.
import { ALL_PERMISSIONS } from "./permissions.mjs";

const DEFAULT_SETTINGS = {
  site_name: "Historical Campaign Studio",
  hero_title: "The Second World War, staged on Roblox.",
  hero_subtitle:
    "Researched weapons, real divisions, and a community that runs its own front line. Pick a side, join a unit, and earn your service record.",
  hero_stat_1_label: "Founded",
  hero_stat_1_value: "2024",
  hero_stat_2_label: "Studio staff",
  hero_stat_2_value: "9",
  hero_stat_3_label: "Flagship title",
  hero_stat_3_value: "The Pacific War",
  footer_blurb: "An independent Roblox studio building historically grounded WWII games.",
  footer_columns: JSON.stringify([
    {
      title: "Community",
      links: [
        { label: "Players", url: "/players" },
        { label: "Factions", url: "/factions" },
        { label: "Forums", url: "/forum" }
      ]
    },
    {
      title: "Studio",
      links: [
        { label: "Games", url: "/games" },
        { label: "Community rules", url: "/rules" },
        { label: "Privacy policy", url: "/privacy" },
        { label: "Terms of service", url: "/terms" }
      ]
    },
    { title: "Elsewhere", links: [{ label: "Discord", url: "https://discord.com/invite/Ddm9eU9zVz" }] }
  ]),
  default_theme: "light",
  // Fixed pages at /rules, /privacy and /terms, edited in Settings.
  page_rules: "The community rules haven't been written yet. Edit them in **Settings**.",
  page_privacy:
    "We store the accounts you link (Discord, Google, Roblox username and avatar), what you post, and what you submit in applications. Your Google email is never shown to other members. We use this only to run the site and community, and nothing is sold.\n\nAdd your full policy in **Settings**.",
  page_terms: "The terms of service haven't been written yet. Edit them in **Settings**."
};

async function isEmpty(client, table) {
  const { rows } = await client.query(`SELECT EXISTS (SELECT 1 FROM ${table}) AS has`);
  return !rows[0].has;
}

export async function seed(client) {
  // The built-in Owner role always carries every permission, including ones
  // added in later versions.
  if (await isEmpty(client, "roles")) {
    await client.query(
      "INSERT INTO roles (name, color, permissions, position, is_system) VALUES ('Owner', '#D99A1E', $1, 255, true)",
      [JSON.stringify(ALL_PERMISSIONS)]
    );
  } else {
    await client.query("UPDATE roles SET permissions = $1 WHERE is_system", [JSON.stringify(ALL_PERMISSIONS)]);
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await client.query("INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [key, value]);
  }

  if (await isEmpty(client, "forum_categories")) {
    await client.query(
      "INSERT INTO forum_categories (name, description, position) VALUES ($1, $2, 0), ($3, $4, 1)",
      [
        "General",
        "Anything about the studio and its games.",
        "Recruitment & divisions",
        "Looking for a unit, or recruiting for one."
      ]
    );
  }

  if (await isEmpty(client, "org_units")) {
    const allied = (
      await client.query(
        `INSERT INTO org_units (name, slug, unit_type, description, banner_color, position)
         VALUES ('Allied Powers', 'allied-powers', 'Faction', 'The coalition holding the line across every theater the studio runs a campaign in.', '#2F5D6E', 0) RETURNING id`
      )
    ).rows[0].id;
    await client.query(
      `INSERT INTO org_units (parent_id, name, slug, unit_type, description, banner_color, position)
       VALUES ($1, 'United States', 'united-states', 'Nation', 'US forces across the Pacific and European theaters.', '#3E7A8C', 0)`,
      [allied]
    );
    await client.query(
      `INSERT INTO org_units (name, slug, unit_type, description, banner_color, position) VALUES
       ('Axis Powers', 'axis-powers', 'Faction', 'The opposing coalition.', '#8C3B2E', 1),
       ('Civilians', 'civilians', 'Faction', 'Non-combatant roleplay and support roles.', '#7A7F5A', 2)`
    );
  }

  if (await isEmpty(client, "games")) {
    const gameId = (
      await client.query(
        `INSERT INTO games (title, slug, description, roblox_url, banner_color, position)
         VALUES ('The Pacific War', 'the-pacific-war', 'Our first release: a squad-based Pacific-theater shooter.', 'https://www.roblox.com/groups/33890204/Extreme-Campaign-Studio', '#2F5D6E', 0) RETURNING id`
      )
    ).rows[0].id;
    await client.query(
      `INSERT INTO game_releases (game_id, kind, title, slug, body, draft, published_at)
       VALUES ($1, 'devlog', $2, 'welcome-to-the-pacific-war', $3, false, now())
       ON CONFLICT (game_id, slug) DO NOTHING`,
      [
        gameId,
        "Welcome to The Pacific War",
      "Update notes and news for this game will appear here. Post them from **Dashboard → Games**."
      ]
    );
  }
}
