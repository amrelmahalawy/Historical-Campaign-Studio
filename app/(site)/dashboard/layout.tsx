import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CommandPalette, PaletteButton, type Command } from "@/components/command-palette";
import { DashNav } from "@/components/dash-nav";
import { can, requireUserPage } from "@/lib/auth";
import { consoleAccess, dashboardSections } from "@/lib/dashboard";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false } };

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const me = await requireUserPage("/dashboard");
  const access = await consoleAccess(me);
  if (access === "none") redirect("/?denied=1");
  const sections = await dashboardSections(me);
  const full = access === "full";
  const P = PERMISSIONS;
  const commands: Command[] = [
    ...sections.map((s) => ({ href: s.href, label: s.label, group: "Sections", keywords: s.group })),
    ...[
      sections.some((s) => s.href === "/dashboard/tasks") && { href: "/dashboard/tasks/new", label: "Start a task", keywords: "order hand" },
      full && can(me, P.ANNOUNCEMENTS_MANAGE) && { href: "/dashboard/announcements", label: "Post an announcement", keywords: "news" },
      full && (can(me, P.APPLICATIONS_MANAGE) || sections.some((s) => s.href === "/dashboard/applications")) && {
        href: "/dashboard/applications/new",
        label: "Create an application form",
        keywords: "apply recruit"
      },
      full && can(me, P.ROLES_MANAGE) && { href: "/dashboard/roles", label: "Create a role", keywords: "permissions rank" },
      full && can(me, P.SETTINGS_MANAGE) && { href: "/dashboard/settings#banner", label: "Show a site-wide notice", keywords: "banner alert maintenance" },
      full && can(me, P.SETTINGS_MANAGE) && { href: "/dashboard/settings#members", label: "Open or close new sign-ups", keywords: "registration join" },
      full && can(me, P.LOGS_VIEW) && { href: "/dashboard/logs/export", label: "Download the audit log (CSV)", keywords: "export" }
    ]
      .filter((c): c is { href: string; label: string; keywords: string } => Boolean(c))
      .map((c) => ({ ...c, group: "Actions" })),
    { href: "/", label: "Back to the site", group: "Site" },
    { href: `/profile/${me.id}`, label: "Your service record", group: "Site" }
  ];
  return (
    <div className="console mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[13rem_1fr] lg:py-10">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <PaletteButton />
        <DashNav sections={sections} />
      </aside>
      <div className="min-w-0">{children}</div>
      <CommandPalette commands={commands} members={full && (can(me, P.USERS_MANAGE) || can(me, P.CAREER_MANAGE))} logs={full && can(me, P.LOGS_VIEW)} />
    </div>
  );
}
