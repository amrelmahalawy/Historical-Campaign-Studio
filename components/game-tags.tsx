import { GAME_STATUS, RELEASE_KIND, type GameStatus, type ReleaseKind } from "@/lib/games/labels";
import { cx } from "./ui";

/** A game's label: Announced, In development, Early access, Released or Retired. */
export function StatusTag({ status, className }: { status: GameStatus; className?: string }) {
  return <span className={cx("tag", `tag-${status}`, className)}>{GAME_STATUS[status]}</span>;
}

/** A timeline entry's kind: Release, Hotfix or Devlog. */
export function KindTag({ kind, className }: { kind: ReleaseKind; className?: string }) {
  return <span className={cx("tag", `tag-${kind}`, className)}>{RELEASE_KIND[kind]}</span>;
}

/** "v2.4" for a versioned entry, "Devlog" for one without a version. */
export function versionLabel(r: { kind: ReleaseKind; version: string | null }): string {
  if (r.version) return /^v/i.test(r.version) ? r.version : `v${r.version}`;
  return RELEASE_KIND[r.kind];
}

/** "1,240 playing now · 3,100 peak this week"; the live part hides at 0, the whole line when both are 0. */
export function playersLine({ live, weekPeak }: { live: number; weekPeak: number }): string | null {
  const n = (v: number) => v.toLocaleString("en-GB");
  const parts = [live > 0 && `${n(live)} playing now`, weekPeak > 0 && `${n(weekPeak)} peak this week`].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
