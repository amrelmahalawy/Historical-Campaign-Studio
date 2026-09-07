// Usage: npm run make-owner -- <userId>
// Find a user's id from the Users panel in the dashboard, or by inspecting
// the `users` table directly with a SQLite browser on data/hcs.sqlite.
const db = require("../db");

const userId = process.argv[2];

if (!userId) {
  console.log("Usage: npm run make-owner -- <userId>");
  const users = db.prepare("SELECT id, display_name, is_owner FROM users").all();
  console.log("\nExisting users:");
  users.forEach((u) => console.log(`  #${u.id}  ${u.display_name}${u.is_owner ? "  (already owner)" : ""}`));
  process.exit(1);
}

const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
if (!user) {
  console.error(`No user with id ${userId}.`);
  process.exit(1);
}

db.prepare("UPDATE users SET is_owner = 1 WHERE id = ?").run(userId);
console.log(`${user.display_name} (#${userId}) is now an Owner.`);
