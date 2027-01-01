import Link from "next/link";
import { setTheme } from "@/lib/actions/account";
import type { CurrentUser } from "@/lib/auth";
import { consoleAccess } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { flagshipGame } from "@/lib/games/data";
import { HeaderShell, MobileMenu, NavLinks, NotificationBell, Popover, type NavItem } from "./header-client";
import { DiscordIcon, Mark, MoonIcon, PlayIcon, SunIcon } from "./icons";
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
        className="rounded-[3px] p-1.5 text-muted transition-colors hover:text-ink"
      >
        {theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
      </button>
    </form>
  );
}

export async function SiteHeader({ me, theme }: { me: CurrentUser | null; theme: "light" | "dark" }) {
  const [settings, flagship] = await Promise.all([getSettings(), flagshipGame()]);
  // Fixed tabs (not editable). Community holds the Feed, Announcements, Forums and Players.
  const items: NavItem[] = [
    { href: "/battles", label: "Battles" },
    { href: "/games", label: "Games" },
    { href: "/factions", label: "Factions" },
    { href: "/community", label: "Community", also: ["/feed", "/posts", "/announcements", "/forum", "/players"] }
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
    <a href="/login" className={buttonClass("quiet", "sm")}>
      <DiscordIcon size={16} /> Sign in with Discord
    </a>
  );
  // Play: the flagship game on Roblox. Hidden when no game has a Roblox link yet.
  const play = flagship?.roblox_url ? (
    <a href={flagship.roblox_url} target="_blank" rel="noreferrer noopener" className={buttonClass("signal", "sm")}>
      <PlayIcon size={13} /> Play<span className="sr-only"> {flagship.title} on Roblox (opens in a new tab)</span>
    </a>
  ) : null;

  return (
    <HeaderShell className="site-header sticky top-0 z-40 border-b border-line bg-paper/92 text-ink backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-raised focus:px-3 focus:py-1.5">
        Skip to content
      </a>
      <ScrollWatcher />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-[3px] text-ink">
          <Mark size={32} />
          {/* Its name starts with the words on screen: "HCS, Historical Campaign Studio home" below xl. */}
          <span className="font-display text-2xl font-bold leading-none">
            <span className="hidden xl:inline">{settings.site_name || "Historical Campaign Studio"}</span>
            <span className="xl:hidden">
              HCS<span className="sr-only">, {settings.site_name || "Historical Campaign Studio"}</span>
            </span>
            <span className="sr-only"> home</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <NavLinks items={items} className="flex items-center gap-6" />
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
                    <Link className="block px-4 py-2 hover:bg-surface" href="/feed">
                      Feed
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
            <span className="hidden lg:block">{signIn}</span>
          )}
          {play && <span className="hidden sm:block">{play}</span>}
          <MobileMenu items={items}>
            {(play || !me) && (
              <div className="flex flex-wrap gap-2">
                {play}
                {!me && signIn}
              </div>
            )}
          </MobileMenu>
        </div>
      </div>
    </HeaderShell>
  );
}
