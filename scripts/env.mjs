// Loads .env then .env.local (later wins) for standalone scripts — the same
// files Next.js reads.
import { existsSync } from "node:fs";
import dotenv from "dotenv";

export function loadEnv() {
  for (const file of [".env", ".env.local"]) {
    if (existsSync(file)) dotenv.config({ path: file, override: true, quiet: true });
  }
  // pg treats sslmode=require as verify-full today; say so explicitly.
  for (const key of ["DATABASE_URL", "DATABASE_URL_UNPOOLED"]) {
    if (process.env[key]) process.env[key] = process.env[key].replace(/sslmode=(require|prefer|verify-ca)/, "sslmode=verify-full");
  }
}
