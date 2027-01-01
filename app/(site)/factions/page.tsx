import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageTitle } from "@/components/ui";
import { getUnits, type UnitRow } from "@/lib/data";

export const metadata: Metadata = { title: "Factions" };

type Unit = UnitRow & { member_count: number };

function Branch({ unit, all, depth }: { unit: Unit; all: Unit[]; depth: number }) {
  const children = all.filter((u) => u.parent_id === unit.id);
  return (
    <li>
      <Link
        href={`/factions/${unit.slug}`}
        className="group flex items-baseline gap-3 py-1.5"
        style={{ paddingLeft: depth ? `${(depth - 1) * 1.25}rem` : 0 }}
      >
        <span className="size-2 shrink-0 translate-y-[-1px] rounded-full" style={{ background: unit.banner_color }} />
        <span className="font-medium group-hover:text-sea">{unit.name}</span>
        <span className="text-sm text-muted">{unit.unit_type}</span>
        <span className="ml-auto text-sm tabular-nums text-muted">{unit.member_count}</span>
      </Link>
      {children.length > 0 && (
        <ul className="border-l border-line pl-3">
          {children.map((c) => (
            <Branch key={c.id} unit={c} all={all} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default async function FactionsPage() {
  const units = await getUnits();
  const roots = units.filter((u) => !u.parent_id);
  const total = (id: number): number =>
    units.filter((u) => u.parent_id === id).reduce((n, c) => n + c.member_count + total(c.id), 0);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <PageTitle
        title="Order of battle"
        lead="Every faction, nation and division in the community. Pick one to see its staff, roster and how to join."
      />

      <div className="mt-10">
        {roots.length === 0 ? (
          <Empty title="No factions yet">Staff can add the first one from the dashboard.</Empty>
        ) : (
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {roots.map((f) => {
              const children = units.filter((u) => u.parent_id === f.id);
              return (
                <section key={f.id} className="flex flex-col">
                  <div className="h-1" style={{ background: f.banner_color }} aria-hidden />
                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <h2 className="text-3xl">
                      <Link href={`/factions/${f.slug}`} className="hover:text-sea">
                        {f.name}
                      </Link>
                    </h2>
                    <span className="text-sm text-muted">{f.unit_type}</span>
                  </div>
                  {f.description && <p className="mt-2 line-clamp-3 text-muted">{f.description.replace(/[#*_>`]/g, "")}</p>}
                  <p className="mt-3 text-sm">
                    <span className="font-semibold tabular-nums">{f.member_count + total(f.id)}</span>{" "}
                    <span className="text-muted">enlisted across {children.length + 1} {children.length ? "units" : "unit"}</span>
                  </p>
                  {children.length > 0 && (
                    <ul className="mt-4 border-t border-line pt-2">
                      {children.map((c) => (
                        <Branch key={c.id} unit={c} all={units} depth={1} />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
