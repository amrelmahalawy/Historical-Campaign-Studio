import Link from "next/link";

/*
  Tabs on a profile, as plain links (?tab=...) rendered on the server, so they work without
  JavaScript and each tab has its own address. The page decides which tabs exist: Posts first
  (the default), Disciplinary only for the member and career.manage staff, and the follower
  lists (reached from the header's counts) are accepted by pickTab without a tab of their own.
*/

export type ProfileTab = { key: string; label: string; count?: number };

export function ProfileTabs({ base, tabs, current, defaultKey }: { base: string; tabs: ProfileTab[]; current: string; defaultKey: string }) {
  return (
    <nav aria-label="Profile sections" className="-mx-1 flex gap-1 overflow-x-auto border-b-2 border-current/25 px-1">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.key === defaultKey ? base : `${base}?tab=${t.key}`}
          scroll={false}
          aria-current={t.key === current ? "page" : undefined}
          className="record-tab shrink-0 whitespace-nowrap"
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 font-record text-sm opacity-70">{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** Which tab to show: the one asked for if it exists for this viewer, otherwise the default. */
export function pickTab(asked: unknown, tabs: ProfileTab[], defaultKey: string): string {
  return typeof asked === "string" && tabs.some((t) => t.key === asked) ? asked : defaultKey;
}
