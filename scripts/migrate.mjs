// Applies db/migrations/*.sql in order, then seeds defaults into empty tables.
// Uses the direct (unpooled) connection, as Neon recommends for migrations.
//
//   npm run db:migrate
import pg from "pg";
import { loadEnv } from "./env.mjs";
import { runMigrations } from "./run-migrations.mjs";
import { seed } from "./seed.mjs";

loadEnv();
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL_UNPOOLED is not set. Run `neon env pull` or check your .env file.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await runMigrations(client);
  await seed(client);
  console.log("Database is up to date.");
} finally {
  await client.end();
}
