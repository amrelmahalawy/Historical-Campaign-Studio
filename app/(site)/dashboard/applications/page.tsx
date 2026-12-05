import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Empty, PageTitle, StatusPill } from "@/components/ui";
import { hasGlobalOrgManage, manageableUnitIds } from "@/lib/access";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsAdmin() {
  const me = await staffPage("/dashboard/applications");
  const units = [...(await manageableUnitIds(me))];
  const seeAll = can(me, PERMISSIONS.APPLICATIONS_REVIEW) || can(me, PERMISSIONS.APPLICATIONS_MANAGE) || hasGlobalOrgManage(me);
  const forms = await query<{ id: number; title: string; status: string; unit: string | null; pending: number; total: number }>(
    `SELECT f.id, f.title, f.status, o.name AS unit,
            (SELECT COUNT(*)::int FROM application_submissions s WHERE s.form_id = f.id AND s.status = 'pending') AS pending,
            (SELECT COUNT(*)::int FROM application_submissions s WHERE s.form_id = f.id) AS total
     FROM application_forms f LEFT JOIN org_units o ON o.id = f.org_unit_id
     WHERE $1 OR f.org_unit_id = ANY($2) ORDER BY f.status, f.title`,
    [seeAll, units]
  );
  const canCreate = can(me, PERMISSIONS.APPLICATIONS_MANAGE) || units.length > 0;

  return (
    <div className="space-y-8">
      <PageTitle
        title="Applications"
        lead="Forms members fill in to join units or staff teams, and the answers waiting for a decision."
        actions={
          canCreate && (
            <ButtonLink href="/dashboard/applications/new" variant="sea">
              New form
            </ButtonLink>
          )
        }
      />
      {forms.length === 0 ? (
        <Empty title="No forms yet">Create one, then link it from a faction page or share its link.</Empty>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-raised">
          {forms.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <Link href={`/dashboard/applications/${f.id}`} className="min-w-48 flex-1 hover:text-sea">
                <span className="block font-medium">{f.title}</span>
                <span className="block text-sm text-muted">
                  {f.unit ? `For ${f.unit}` : "Studio-wide"}, {f.total} received
                </span>
              </Link>
              {f.pending > 0 && <span className="rounded-full bg-signal px-2.5 py-0.5 text-sm font-medium text-on-signal">{f.pending} waiting</span>}
              <StatusPill status={f.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
