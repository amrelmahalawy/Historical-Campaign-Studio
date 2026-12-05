import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, Input, PageTitle, buttonClass } from "@/components/ui";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Players" };

const PER = 48;

export default async function PlayersPage({ searchParams }: PageProps<"/players">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "";
  const page = Math.max(1, Number(sp.page) || 1);

  // Public directory: names, avatars, top role and units only. No linked-account data.
  const rows = await query<{
    id: number;
    display_name: string;
    avatar_url: string | null;
    role: string | null;
    role_color: string | null;
    units: string | null;
    total: number;
  }>(
    `SELECT u.id, u.display_name, u.avatar_url, r.name AS role, r.color AS role_color,
            (SELECT string_agg(o.name, ', ' ORDER BY o.name) FROM member_org_units m JOIN org_units o ON o.id = m.org_unit_id WHERE m.user_id = u.id) AS units,
            COUNT(*) OVER ()::int AS total
     FROM users u
     LEFT JOIN LATERAL (SELECT r.name, r.color FROM roles r JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = u.id ORDER BY r.position DESC LIMIT 1) r ON true
     WHERE ($1 = '' OR u.display_name ILIKE '%' || $1 || '%')
     ORDER BY lower(u.display_name) LIMIT $2 OFFSET $3`,
    [q.replace(/[%_\\]/g, (c) => `\\${c}`), PER, (page - 1) * PER]
  );
  const total = rows[0]?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER));
  const link = (p: number) => `?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <PageTitle
        title="Players"
        lead={`${total} ${total === 1 ? "member" : "members"} on the roll${q ? ` matching “${q}”` : ""}.`}
        actions={
          <form className="flex gap-2" role="search">
            <Input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search players by name" className="w-56" />
            <button className={buttonClass("quiet")}>Search</button>
          </form>
        }
      />
      <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((u) => (
          <li key={u.id} className="border-b border-line">
            <Link href={`/profile/${u.id}`} className="flex items-center gap-3 py-3 hover:text-sea">
              <Avatar src={u.avatar_url} name={u.display_name} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{u.display_name}</span>
                <span className="block truncate text-sm text-muted">
                  {[u.role, u.units].filter(Boolean).join(", ") || "Enlisted"}
                </span>
              </span>
              {u.role_color && <span className="size-2.5 shrink-0 rounded-full" style={{ background: u.role_color }} aria-hidden />}
            </Link>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="mt-6 text-muted">Nobody matches that search.</p>}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center gap-2">
          {page > 1 && (
            <Link href={link(page - 1)} className={buttonClass("quiet", "sm")}>
              Previous
            </Link>
          )}
          <span className="px-2 text-sm text-muted">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={link(page + 1)} className={buttonClass("quiet", "sm")}>
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
