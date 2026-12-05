import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { Contours } from "@/components/contours";
import { ExternalIcon } from "@/components/icons";
import { Markdown } from "@/components/markdown";
import { Avatar, ButtonLink, Empty, buttonClass } from "@/components/ui";
import { canManageUnit } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { getUnits } from "@/lib/data";
import { query } from "@/lib/db";

export async function generateMetadata({ params }: PageProps<"/factions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const unit = (await getUnits()).find((u) => u.slug === slug);
  return { title: unit?.name || "Faction" };
}

export default async function FactionPage({ params }: PageProps<"/factions/[slug]">) {
  const { slug } = await params;
  const units = await getUnits();
  const unit = units.find((u) => u.slug === slug);
  if (!unit) notFound();

  const me = await getCurrentUser();
  const trail: typeof units = [];
  for (let p = unit.parent_id; p; ) {
    const parent = units.find((u) => u.id === p);
    if (!parent || trail.includes(parent)) break;
    trail.unshift(parent);
    p = parent.parent_id;
  }
  const children = units.filter((u) => u.parent_id === unit.id);

  const [staff, roster, forms] = await Promise.all([
    query<{ user_id: number; title: string; display_name: string; avatar_url: string | null }>(
      `SELECT s.user_id, s.title, u.display_name, u.avatar_url FROM org_unit_staff s JOIN users u ON u.id = s.user_id
       WHERE s.org_unit_id = $1 ORDER BY s.position, s.id`,
      [unit.id]
    ),
    query<{ user_id: number; rank_name: string | null; display_name: string; avatar_url: string | null; joined_at: Date }>(
      `SELECT m.user_id, r.name AS rank_name, u.display_name, u.avatar_url, m.joined_at FROM member_org_units m
       JOIN users u ON u.id = m.user_id LEFT JOIN faction_ranks r ON r.id = m.rank_id WHERE m.org_unit_id = $1 ORDER BY m.joined_at`,
      [unit.id]
    ),
    query<{ id: number; title: string }>("SELECT id, title FROM application_forms WHERE org_unit_id = $1 AND status = 'open' ORDER BY id", [unit.id])
  ]);
  const canManage = me ? await canManageUnit(me, unit.id) : false;

  return (
    <>
      <header className="relative overflow-hidden border-b border-line bg-surface">
        <div className="absolute inset-x-0 top-0 h-2" style={{ background: unit.banner_color }} />
        <Contours animated seed={unit.id * 7 + 3} hills={[[1150, 240, 9], [820, 520, 5]]} className="absolute inset-0 h-full w-full" />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/factions" className="hover:text-ink">
              Order of battle
            </Link>
            {trail.map((t) => (
              <span key={t.id}>
                {" / "}
                <Link href={`/factions/${t.slug}`} className="hover:text-ink">
                  {t.name}
                </Link>
              </span>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-muted">{unit.unit_type}</p>
              <h1 className="text-5xl sm:text-6xl">
                <ViewTransition name={`unit-name-${unit.id}`} share="morph" default="none">
                  <span className="inline-block">{unit.name}</span>
                </ViewTransition>
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {forms.map((f) => (
                <ButtonLink key={f.id} href={`/apply/${f.id}`} variant="signal">
                  {forms.length > 1 ? f.title : `Apply to join`}
                </ButtonLink>
              ))}
              {unit.roblox_group_url && (
                <a href={unit.roblox_group_url} target="_blank" rel="noreferrer noopener" className={buttonClass("quiet")}>
                  Roblox group <ExternalIcon size={15} />
                </a>
              )}
              {canManage && (
                <ButtonLink href={`/dashboard/factions/${unit.id}`} variant="ghost">
                  Manage unit
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-12">
          {unit.description && <Markdown source={unit.description} />}

          <section>
            <h2 className="text-3xl">
              Roster <span className="text-muted">({roster.length})</span>
            </h2>
            {roster.length === 0 ? (
              <p className="mt-3 text-muted">Nobody is enlisted here yet.</p>
            ) : (
              <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {roster.map((m) => (
                  <li key={m.user_id} className="border-b border-line">
                    <Link href={`/profile/${m.user_id}`} className="flex items-center gap-3 py-2.5 hover:text-sea">
                      <Avatar src={m.avatar_url} name={m.display_name} size={30} />
                      <span className="min-w-0 flex-1 truncate">{m.display_name}</span>
                      {m.rank_name && <span className="shrink-0 font-record text-sm text-muted">{m.rank_name}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-10">
          <section>
            <h2 className="text-2xl">Command staff</h2>
            {staff.length === 0 ? (
              <p className="mt-2 text-muted">No staff listed.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {staff.map((s) => (
                  <li key={s.user_id}>
                    <Link href={`/profile/${s.user_id}`} className="flex items-center gap-3 hover:text-sea">
                      <Avatar src={s.avatar_url} name={s.display_name} size={38} />
                      <span>
                        <span className="block font-medium leading-tight">{s.display_name}</span>
                        <span className="block text-sm text-muted">{s.title}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {children.length > 0 && (
            <section>
              <h2 className="text-2xl">Sub-units</h2>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {children.map((c) => (
                  <li key={c.id}>
                    <Link href={`/factions/${c.slug}`} className="flex items-center gap-3 py-2.5 hover:text-sea">
                      <span className="size-2.5 rounded-full" style={{ background: c.banner_color }} />
                      <span className="flex-1">{c.name}</span>
                      <span className="text-sm text-muted">{c.member_count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {forms.length === 0 && !unit.roblox_group_url && children.length === 0 && staff.length === 0 && (
            <Empty title="Quiet sector">This unit hasn&apos;t posted a way to join yet.</Empty>
          )}
        </aside>
      </div>
    </>
  );
}
