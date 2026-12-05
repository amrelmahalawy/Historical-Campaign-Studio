import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

/**
 * Lakebase Postgres on Neon, via node-postgres and the pooled DATABASE_URL
 * (PgBouncer). Schema changes live in db/migrations and run with
 * `npm run db:migrate` over the direct connection — never at app start.
 */
function connectionString() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Run `neon env pull` or `neon deploy`.");
  // pg treats sslmode=require as verify-full today; say so explicitly.
  return url.replace(/sslmode=(require|prefer|verify-ca)/, "sslmode=verify-full");
}

const globalForDb = globalThis as unknown as { hcsPool?: Pool };

export const pool =
  globalForDb.hcsPool ??
  new Pool({
    connectionString: connectionString(),
    max: 10,
    idleTimeoutMillis: 30_000
  });

if (process.env.NODE_ENV !== "production") globalForDb.hcsPool = pool;

type Param = string | number | boolean | null | Date | undefined | number[] | string[];

export async function query<T extends QueryResultRow = QueryResultRow>(sql: string, params: Param[] = []): Promise<T[]> {
  const res = await pool.query<T>(sql, params as unknown[]);
  return res.rows;
}

export async function one<T extends QueryResultRow = QueryResultRow>(sql: string, params: Param[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
