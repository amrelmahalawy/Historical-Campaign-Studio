"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { markNotificationsRead } from "@/lib/actions/account";
import { BellIcon, CloseIcon, MenuIcon } from "./icons";
import { cx } from "./ui";

/** A header tab. `also`: other sections that live under this tab (Community holds the forums and players). */
export type NavItem = { href: string; label: string; also?: string[] };

/** Pages that open on the War room's dark surface: the landing page and the battles atlas and records. */
const darkTop = (pathname: string) => pathname === "/" || pathname === "/battles" || pathname.startsWith("/battles/");

/**
 * The header element. On pages that open on the War room's dark surface it
 * goes dark too, so it doesn't sit as a light bar over the dark map;
 * everywhere else it follows the visitor's theme.
 */
export function HeaderShell({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <header className={className} data-theme={darkTop(pathname) ? "dark" : undefined}>
      {children}
    </header>
  );
}

function isActive(pathname: string, item: NavItem) {
  const under = (href: string) => pathname === href || pathname.startsWith(href + "/");
  if (item.href === "/") return pathname === "/";
  return under(item.href) || (item.also ?? []).some(under);
}

export function NavLinks({ items, className }: { items: NavItem[]; className?: string }) {
  const pathname = usePathname();
  return (
    <ul className={className}>
      {items.map((item) => {
        const active = isActive(pathname, item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "relative block rounded-[3px] px-1 py-2 text-[0.98rem] font-semibold transition-colors",
                active ? "text-ink" : "text-muted hover:text-ink",
                "after:absolute after:inset-x-1 after:-bottom-px after:h-0.5",
                active ? "after:bg-signal" : "after:bg-transparent"
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** A small disclosure that closes on outside click, Escape, or navigation. */
export function Popover({
  button,
  label,
  children,
  align = "right",
  onOpen,
  panelClassName
}: {
  button: ReactNode;
  label: string;
  children: ReactNode;
  align?: "left" | "right";
  onOpen?: () => void;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          if (!open) onOpen?.();
        }}
        className="flex items-center gap-2 rounded-[3px] p-1.5 text-muted transition-colors hover:text-ink aria-expanded:text-ink"
      >
        {button}
      </button>
      {open && (
        <div
          className={cx(
            "pop-in absolute top-full z-50 mt-2 w-72 overflow-hidden rounded-lg border border-line bg-raised shadow-[0_12px_32px_-12px_rgb(18_32_43/0.35)]",
            align === "right" ? "right-0" : "left-0",
            panelClassName
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export type NotificationItem = {
  id: number;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  when: string;
};

export function NotificationBell({ items, unread }: { items: NotificationItem[]; unread: number }) {
  return (
    <Popover
      label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      onOpen={() => {
        if (unread) void markNotificationsRead();
      }}
      panelClassName="w-80"
      button={
        <span className="relative">
          <BellIcon size={20} />
          {unread > 0 && (
            <span className="absolute -right-1.5 -top-1.5 min-w-4 rounded-full bg-signal px-1 text-center text-[0.68rem] font-semibold leading-4 text-on-signal">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </span>
      }
    >
      <p className="border-b border-line px-4 py-2.5 font-display text-lg">Notifications</p>
      {items.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted">Nothing yet. Replies, reviews and awards show up here.</p>
      ) : (
        <ul className="max-h-96 divide-y divide-line overflow-y-auto">
          {items.map((n) => {
            const inner = (
              <>
                <span className="flex items-start gap-2">
                  {!n.read && <span className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" aria-label="New" />}
                  <span className="text-[0.95rem] leading-snug">{n.title}</span>
                </span>
                {n.body && <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{n.body}</span>}
                <span className="mt-1 block text-xs text-muted">{n.when}</span>
              </>
            );
            return (
              <li key={n.id}>
                {n.link ? (
                  <Link href={n.link} className="block px-4 py-3 hover:bg-surface">
                    {inner}
                  </Link>
                ) : (
                  <div className="px-4 py-3">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Popover>
  );
}

export function MobileMenu({ items, children }: { items: NavItem[]; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded-[3px] p-1.5 text-ink"
      >
        {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
      </button>
      {open && (
        <div className="pop-in absolute inset-x-0 top-full z-40 border-b border-line bg-paper px-5 pb-6 pt-2 shadow-lg">
          <NavLinks items={items} className="flex flex-col divide-y divide-line" />
          {children && <div className="mt-4">{children}</div>}
        </div>
      )}
    </div>
  );
}
