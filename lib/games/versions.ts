import type { ReleaseKind } from "./labels";

/** "0.9", "v0.9" and "2.4.1" become number lists. Anything else is null. */
export function parseVersion(v: string): number[] | null {
  const m = /^v?(\d+(?:\.\d+)*)$/i.exec(v.trim());
  return m ? m[1].split(".").map(Number) : null;
}

/** Numeric comparison; missing parts count as 0, so "v2.4" equals "2.4.0". Unparseable versions sort lowest. */
export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return pa ? 1 : pb ? -1 : 0;
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

function kebab(s: string, max: number): string {
  return s
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

/** `v0-9` for releases and hotfixes, a kebab-cased title (max 60 chars) for devlogs. */
export function entrySlug(r: { kind: ReleaseKind; version: string | null; title: string }): string {
  if (r.kind !== "devlog" && r.version) {
    const parts = parseVersion(r.version);
    if (parts) return `v${parts.join("-")}`;
  }
  return kebab(r.title, 60) || "entry";
}

/** What the public may see: published, not draft, newest first. */
export function visibleTimeline<T extends { draft: boolean; published_at: Date | null }>(rows: T[]): T[] {
  return rows
    .filter((r) => !r.draft && r.published_at !== null)
    .sort((a, b) => b.published_at!.getTime() - a.published_at!.getTime());
}
