// Make an existing member an owner (full control, outranks every role).
// They must have signed in once first.
//
//   npm run make-owner -- 12            (by member id: the number in /profile/12)
//   npm run make-owner -- "Display Name"
import pg from "pg";
import { loadEnv } from "./env.mjs";

loadEnv();
const who = process.argv.slice(2).join(" ").trim();
if (!who) {
  console.error('Usage: npm run make-owner -- <member id or "display name">');
  process.exit(1);
}
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Check your .env file.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const byId = /^\d+$/.test(who);
  const { rows } = await client.query(
    byId ? "SELECT id, display_name, is_owner FROM users WHERE id = $1" : "SELECT id, display_name, is_owner FROM users WHERE lower(display_name) = lower($1)",
    [byId ? Number(who) : who]
  );
  if (rows.length === 0) {
    console.error(`No member matches "${who}". They need to sign in with Discord once first.`);
    process.exit(1);
  }
  if (rows.length > 1) {
    console.error(`${rows.length} members are called "${who}". Use their id instead:`);
    for (const r of rows) console.error(`  ${r.id}  ${r.display_name}`);
    process.exit(1);
  }
  const user = rows[0];
  if (user.is_owner) {
    console.log(`${user.display_name} (#${user.id}) is already an owner.`);
  } else {
    await client.query("UPDATE users SET is_owner = true WHERE id = $1", [user.id]);
    await client.query("INSERT INTO audit_log (actor_user_id, action, target_type, target_id, details) VALUES (NULL, 'owner.grant', 'user', $1, $2)", [
      String(user.id),
      JSON.stringify({ via: "make-owner script" })
    ]);
    console.log(`${user.display_name} (#${user.id}) is now an owner.`);
  }
} finally {
  await client.end();
}
