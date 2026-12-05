import type { Metadata } from "next";
import Link from "next/link";
import { Input, PageTitle, Select, buttonClass, cx, formatDate } from "@/components/ui";
import { ACTION_GROUPS, actionLabel, detailSummary } from "@/lib/audit-labels";
import { PERIODS, logRows, parseLogFilter } from "@/lib/audit-query";
import { staffPage } from "@/lib/dashboard";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Audit log" };

const PER = 50;

function target(type: string | null, id: string | null) {
  if (!type) return null;
  const links: Record<string, (id: string) => string> = {
    user: (i) => `/dashboard/members/${i}`,
    role: () => "/dashboard/roles",
    announcement: () => "/dashboard/announcements",
    application_form: (i) => `/dashboard/applications/${i}`,
    game: (i) => `/dashboard/games/${i}`,
    org_unit: (i) => `/dashboard/factions/${i}`,
    forum_thread: (i) => `/forum/thread/${i}`,
    site_settings: () => "/dashboard/settings"
  };
  const label = `${type.replace(/_/g, " ")}${id ? ` #${id}` : ""}`;
  const href = id || type === "site_settings" || type === "role" ? links[type]?.(id ?? "") : undefined;
  return href ? (
    <Link href={href} className="hover:text-sea">
      {label}
    </Link>
  ) : (
    label
  );
}

export default async function LogsPage({ searchParams }: PageProps<"/dashboard/logs">) {
  await staffPage("/dashboard/logs", PERMISSIONS.LOGS_VIEW);
  const sp = await searchParams;
  const f = parseLogFilter(sp);
  const page = Math.max(1, Number(sp.page) || 1);
  const rows = await logRows(f, PER + 1, (page - 1) * PER);
  const more = rows.length > PER;
  const params = { ...(f.q ? { q: f.q } : {}), ...(f.group ? { group: f.group } : {}), ...(f.period !== "all" ? { period: f.period } : {}) };
  const link = (p: number) => `?${new URLSearchParams({ ...params, page: String(p) })}`;
  const filtered = Object.keys(params).length > 0;

  // Group the page's entries by day, so a busy log reads like a diary.
  const days = new Map<string, typeof rows>();
  for (const r of rows.slice(0, PER)) {
    const d = formatDate(r.created_at);
    days.set(d, [...(days.get(d) ?? []), r]);
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Audit log"
        lead="Every staff change and sign-in, newest first. Open an entry to see exactly what changed."
        actions={
          <a href={`/dashboard/logs/export?${new URLSearchParams(params)}`} className={buttonClass("quiet")} download>
            Download CSV
          </a>
        }
      />

      <form className="flex flex-wrap items-end gap-3 rounded-lg border border-line bg-raised p-3" role="search">
        <label className="min-w-48 flex-1">
          <span className="mb-1 block text-sm text-muted">Staff name or action</span>
          <Input name="q" defaultValue={f.q} placeholder="e.g. Amr, or role." />
        </label>
        <label>
          <span className="mb-1 block text-sm text-muted">Type</span>
          <Select name="group" defaultValue={f.group} className="!w-auto">
            <option value="">Everything</option>
            {Object.entries(ACTION_GROUPS).map(([k, g]) => (
              <option key={k} value={k}>
                {g.label}
              </option>
            ))}
          </Select>
        </label>
        <label>
          <span className="mb-1 block text-sm text-muted">When</span>
          <Select name="period" defaultValue={f.period} className="!w-auto">
            {Object.entries(PERIODS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </Select>
        </label>
        <button className={buttonClass("sea")}>Apply</button>
        {filtered && (
          <Link href="/dashboard/logs" className={buttonClass("ghost")}>
            Reset
          </Link>
        )}
      </form>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-4 py-10 text-center text-muted">
          {filtered ? "Nothing matches these filters. Try a longer period or another type." : "Nothing has been logged yet."}
        </p>
      ) : (
        <div className="space-y-6">
          {[...days].map(([day, entries]) => (
            <section key={day}>
              <h2 className="mb-2 font-sans text-sm font-medium text-muted">{day}</h2>
              <ul className="divide-y divide-line rounded-lg border border-line bg-raised">
                {entries.map((r) => {
                  const summary = detailSummary(r.details);
                  return (
                    <li key={r.id}>
                      <details className="group">
                        <summary className={cx("flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-0.5 px-4 py-2.5 hover:bg-surface", !summary && "cursor-default")}>
                          <span className="w-14 shrink-0 text-sm tabular-nums text-muted">
                            {new Date(r.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          <span className="min-w-0 flex-1">
                            {r.actor_id ? (
                              <Link href={`/dashboard/members/${r.actor_id}`} className="font-medium hover:text-sea">
                                {r.actor}
                              </Link>
                            ) : (
                              <span className="font-medium">System</span>
                            )}{" "}
                            <span>{actionLabel(r.action).toLowerCase()}</span>
                            {r.target_type && <span className="text-muted"> · {target(r.target_type, r.target_id)}</span>}
                          </span>
                          {summary && <span className="text-sm text-muted group-open:hidden">Details</span>}
                        </summary>
                        {summary && (
                          <dl className="grid gap-x-6 gap-y-1 border-t border-line bg-surface px-4 py-3 text-sm sm:grid-cols-[10rem_1fr]">
                            <dt className="text-muted">Action</dt>
                            <dd className="font-record">{r.action}</dd>
                            {Object.entries(r.details as Record<string, unknown>).map(([k, v]) => (
                              <div key={k} className="contents">
                                <dt className="text-muted">{k.replace(/_/g, " ")}</dt>
                                <dd className="break-words">{Array.isArray(v) ? v.join(", ") || "none" : typeof v === "object" ? JSON.stringify(v) : String(v)}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </details>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <nav aria-label="Pages" className="flex gap-2">
        {page > 1 && (
          <Link href={link(page - 1)} className={buttonClass("quiet", "sm")}>
            Newer
          </Link>
        )}
        {more && (
          <Link href={link(page + 1)} className={buttonClass("quiet", "sm")}>
            Older
          </Link>
        )}
      </nav>
    </div>
  );
}
