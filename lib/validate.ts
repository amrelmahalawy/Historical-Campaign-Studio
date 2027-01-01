import { z } from "zod";

/** Lowercase, dash-separated, url-safe. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export const slug = z
  .string()
  .trim()
  .min(1, "Add a URL name.")
  .max(60)
  .transform(slugify)
  .refine((s) => s.length > 0, "Use letters or numbers in the URL name.");

export const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Colors must look like #1C4E5D.");

/** Only http(s) links or site-relative paths — no javascript:, data:, etc. */
export function isSafeUrl(value: string): boolean {
  const v = value.trim();
  if (v.startsWith("/") && !v.startsWith("//")) return true;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export const safeUrl = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeUrl, "Links must start with https:// or /.");

export const optionalSafeUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || isSafeUrl(v), "Links must start with https:// or /.")
  .transform((v) => (v === "" ? null : v));

export const text = (max: number, label = "This field") =>
  z.string().trim().min(1, `${label} can't be empty.`).max(max, `${label} is too long (max ${max}).`);

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

/** The largest value a Postgres `integer` column holds; larger ids can't exist. */
export const MAX_DB_INT = 2_147_483_647;
export const id = z.coerce.number().int().positive().max(MAX_DB_INT, "That id is out of range.");
export const optionalId = z
  .union([z.literal(""), z.coerce.number().int().positive().max(MAX_DB_INT, "That id is out of range.")])
  .transform((v) => (v === "" ? null : v));

export const position = z.coerce.number().int().min(0).max(255).default(0);

export const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal(""), z.null(), z.undefined()])
  .transform((v) => v === "on" || v === "true");

/** Turn a FormData into a plain object (last value wins, except keys ending in []). */
export function formObject(fd: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of fd.entries()) {
    if (key.startsWith("$ACTION")) continue;
    if (key.endsWith("[]")) {
      const k = key.slice(0, -2);
      (out[k] as unknown[] | undefined) ? (out[k] as unknown[]).push(value) : (out[k] = [value]);
    } else {
      out[key] = value;
    }
  }
  return out;
}
