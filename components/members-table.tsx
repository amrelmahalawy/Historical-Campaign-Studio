"use client";

import Link from "next/link";
import { useState } from "react";
import { bulkMemberRole } from "@/lib/actions/roles";
import { ActionForm, SubmitButton } from "./action-form";
import { Ribbon, type RibbonLook } from "./ribbon-rack";
import { Avatar, RoleChip, cx, formatDate } from "./ui";

export type MemberRow = {
  id: number;
  display_name: string;
  avatar_url: string | null;
  is_owner: boolean;
  created_at: string;
  last_seen: string | null;
  warnings: number;
  medals: number;
  /** The first three ribbons in order of wear. */
  ribbons: RibbonLook[];
  roles: { name: string; color: string }[] | null;
};

function seen(iso: string | null) {
  if (!iso) return "Never";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return formatDate(iso);
}

/**
 * The member list with row selection. Ticking members brings up a bar to
 * give or take a role from all of them at once.
 */
export function MembersTable({ rows, roles, canBulk }: { rows: MemberRow[]; roles: { id: number; name: string }[]; canBulk: boolean }) {
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const all = rows.length > 0 && rows.every((r) => picked.has(r.id));
  const toggle = (id: number) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <ActionForm action={bulkMemberRole} onSuccess={() => setPicked(new Set())} className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-line bg-raised">
        <table className="w-full min-w-[44rem] text-left text-[0.95rem]">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              {canBulk && (
                <th className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    aria-label="Select every member on this page"
                    className="size-4 accent-[var(--sea)]"
                    checked={all}
                    onChange={() => setPicked(all ? new Set() : new Set(rows.map((r) => r.id)))}
                  />
                </th>
              )}
              <th className="px-4 py-2.5 font-medium">Member</th>
              <th className="px-4 py-2.5 font-medium">Roles</th>
              <th className="px-4 py-2.5 font-medium">Last seen</th>
              <th className="px-4 py-2.5 text-right font-medium">Warnings</th>
              <th className="px-4 py-2.5 text-right font-medium">Medals</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((u) => (
              <tr key={u.id} className={cx("transition-colors", picked.has(u.id) ? "bg-sea/8" : "hover:bg-surface")}>
                {canBulk && (
                  <td className="px-4 py-2.5">
                    <input
                      type="checkbox"
                      name="userIds[]"
                      value={u.id}
                      aria-label={`Select ${u.display_name}`}
                      className="size-4 accent-[var(--sea)]"
                      checked={picked.has(u.id)}
                      onChange={() => toggle(u.id)}
                    />
                  </td>
                )}
                <td className="px-4 py-2.5">
                  <Link href={`/dashboard/members/${u.id}`} className="flex items-center gap-3 hover:text-sea">
                    <Avatar src={u.avatar_url} name={u.display_name} size={32} />
                    <span>
                      <span className="block font-medium">{u.display_name}</span>
                      <span className="block text-sm text-muted">Joined {formatDate(u.created_at)}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-2.5">
                  <span className="flex flex-wrap gap-1.5">
                    {u.is_owner && <RoleChip name="Owner" color="#D99A1E" />}
                    {(u.roles || []).slice(0, 3).map((r) => (
                      <RoleChip key={r.name} name={r.name} color={r.color} />
                    ))}
                    {(u.roles?.length ?? 0) > 3 && <span className="text-sm text-muted">+{u.roles!.length - 3}</span>}
                    {!u.is_owner && !u.roles?.length && <span className="text-sm text-muted">None</span>}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-muted">{seen(u.last_seen)}</td>
                <td className={cx("px-4 py-2.5 text-right tabular-nums", u.warnings > 0 ? "font-medium text-alert" : "text-muted")}>{u.warnings}</td>
                <td className="px-4 py-2.5 text-right">
                  <span className="inline-flex items-center justify-end gap-2">
                    {u.ribbons.length > 0 && (
                      <span className="flex gap-[2px]">
                        {u.ribbons.map((r) => (
                          <Ribbon key={r.medalId ?? r.name} r={r} width={35} />
                        ))}
                      </span>
                    )}
                    <span className="tabular-nums text-muted">{u.medals}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canBulk && (
        <div
          className={cx(
            "sticky bottom-4 z-30 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 shadow-[0_18px_50px_rgb(0_0_0/0.2)] transition-[opacity,translate] duration-200",
            picked.size ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
          )}
          aria-hidden={!picked.size}
        >
          <span className="font-medium">
            {picked.size} selected
          </span>
          <button type="button" onClick={() => setPicked(new Set())} className="text-sm text-muted hover:text-ink">
            Clear
          </button>
          <span className="flex-1" />
          <select name="mode" aria-label="Give or take" className="field-input !w-auto" defaultValue="add">
            <option value="add">Give role</option>
            <option value="remove">Take role</option>
          </select>
          <select name="roleId" aria-label="Role" className="field-input !w-auto" required defaultValue="">
            <option value="" disabled>
              Choose a role
            </option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <SubmitButton size="md" pendingLabel="Applying…">
            Apply
          </SubmitButton>
        </div>
      )}
    </ActionForm>
  );
}
