"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DashSection } from "@/lib/dashboard";
import { cx } from "./ui";

export function DashNav({ sections }: { sections: DashSection[] }) {
  const pathname = usePathname();
  const groups = [...new Set(sections.map((s) => s.group))];
  return (
    <nav aria-label="Dashboard" className="flex gap-6 overflow-x-auto pb-2 lg:block lg:space-y-6 lg:overflow-visible lg:pb-0">
      {groups.map((g) => (
        <div key={g || "top"} className="shrink-0">
          {g && <p className="mb-1.5 px-3 text-sm text-muted">{g}</p>}
          <ul className="flex gap-1 lg:block lg:space-y-0.5">
            {sections
              .filter((s) => s.group === g)
              .map((s) => {
                const active = s.href === "/dashboard" ? pathname === s.href : pathname.startsWith(s.href);
                return (
                  <li key={s.href}>
                    <Link
                      href={s.href}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "relative block whitespace-nowrap rounded-md px-3 py-1.5 text-[0.95rem] transition-colors",
                        active ? "bg-raised font-medium text-ink shadow-[inset_3px_0_0_var(--signal)]" : "text-muted hover:bg-raised/60 hover:text-ink"
                      )}
                    >
                      {s.label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
