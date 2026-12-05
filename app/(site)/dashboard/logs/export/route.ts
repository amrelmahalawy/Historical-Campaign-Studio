import { NextResponse, type NextRequest } from "next/server";
import { actionLabel } from "@/lib/audit-labels";
import { logRows, parseLogFilter } from "@/lib/audit-query";
import { can, getCurrentUser } from "@/lib/auth";
import { audit } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";

const MAX_ROWS = 10_000;

/** Quote a CSV cell, and defuse values a spreadsheet would run as a formula. */
function cell(v: unknown) {
  let s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !can(me, PERMISSIONS.LOGS_VIEW)) return new NextResponse("Not allowed", { status: 403 });
  const f = parseLogFilter(Object.fromEntries(req.nextUrl.searchParams));
  const rows = await logRows(f, MAX_ROWS);
  const lines = [
    ["Time (UTC)", "Staff member", "Staff ID", "What happened", "Action", "Target", "Target ID", "Details"].map(cell).join(","),
    ...rows.map((r) =>
      [new Date(r.created_at).toISOString(), r.actor ?? "System", r.actor_id, actionLabel(r.action), r.action, r.target_type, r.target_id, r.details].map(cell).join(",")
    )
  ];
  await audit(me.id, "logs.export", null, null, { rows: rows.length, ...f });
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="audit-log-${stamp}.csv"`,
      "Cache-Control": "no-store"
    }
  });
}
