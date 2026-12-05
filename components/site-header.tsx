import Link from "next/link";
import { setTheme } from "@/lib/actions/account";
import type { CurrentUser } from "@/lib/auth";
import { consoleAccess } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { MobileMenu, NavLinks, NotificationBell, Popover, type NavItem } from "./header-client";
import { DiscordIcon, Mark, MoonIcon, SunIcon } from "./icons";
import { ScrollWatcher } from "./motion";
import { Avatar, buttonClass, formatDate } from "./ui";

function ThemeToggle({ theme }: { theme: "light" | "dark" }) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <form action={setTheme}>
      <input type="hidden" name="theme" value={next} />
      <button
        type="submit"
        aria-label={next === "dark" ? "Switch to dark theme" : "Switch to light theme"}
        className="rounded-md p-1.5 text-muted transition-colors hover:text-ink"
      >
        {theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
      </button>
    </form>
  );
}

export async function SiteHeader({ me, theme }: { me: CurrentUser | null; theme: "light" | "dark" }) {
  const settings = await getSettings();
  const items: NavItem[] = [
    { href: "/factions", label: "Factions" },
    { href: "/battles", label: "Battles" },
    { href: "/games", label: "Games" },
    { href: "/forum", label: "Forums" },
    { href: "/players", label: "Players" },
    // Announcements are for members; the fixed header that replaces this list arrives with the public-site rebuild.
    ...(me ? [{ href: "/announcements", label: "Announcements" }] : [])
  ];
  // The console link shows for anyone who may open it, including command staff and task holders.
  const staff = me !== null && (await consoleAccess(me)) !== "none";

  const notes = me
    ? await query<{ id: number; title: string; body: string | null; link: string | null; read: boolean; created_at: Date }>(
        "SELECT id, title, body, link, read, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 12",
        [me.id]
      )
    : [];
  const unread = notes.filter((n) => !n.read).length;

  const signIn = (
    <a href="/login" className={buttonClass("signal", "sm")}>
      <DiscordIcon size={16} /> Sign in
    </a>
  );

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line bg-paper/92 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-raised focus:px-3 focus:py-1.5">
        Skip to content
      </a>
      <ScrollWatcher />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <Mark size={30} className="transition-transform duration-500 hover:rotate-[30deg]" />
          <span className="font-display text-xl font-semibold leading-none tracking-wide">
            {settings.site_name || "Historical Campaign Studio"}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <NavLinks items={items} className="flex items-center gap-5" />
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle theme={theme} />
          {me ? (
            <>
              <NotificationBell
                unread={unread}
                items={notes.map((n) => ({ ...n, when: formatDate(n.created_at, true) }))}
              />
              <Popover label="Your account" button={<Avatar src={me.avatarUrl} name={me.displayName} size={30} />} panelClassName="w-60">
                <div className="border-b border-line px-4 py-3">
                  <p className="font-medium leading-tight">{me.displayName}</p>
                  {me.roles[0] && <p className="text-sm text-muted">{me.roles[0].name}</p>}
                </div>
                <ul className="py-1 text-[0.95rem]">
                  <li>
                    <Link className="block px-4 py-2 hover:bg-surface" href={`/profile/${me.id}`}>
                      Service record
                    </Link>
                  </li>
                  <li>
                    <Link className="block px-4 py-2 hover:bg-surface" href="/account">
                      Account and linked logins
                    </Link>
                  </li>
                  {staff && (
                    <li>
                      <Link className="block px-4 py-2 hover:bg-surface" href="/dashboard">
                        Staff dashboard
                      </Link>
                    </li>
                  )}
                </ul>
                <form action="/auth/logout" method="post" className="border-t border-line">
                  <button type="submit" className="block w-full px-4 py-2.5 text-left text-[0.95rem] text-muted hover:bg-surface hover:text-ink">
                    Sign out
                  </button>
                </form>
              </Popover>
            </>
          ) : (
            <span className="hidden sm:block">{signIn}</span>
          )}
          <MobileMenu items={items}>{!me && signIn}</MobileMenu>
        </div>
      </div>
    </header>
  );
}
