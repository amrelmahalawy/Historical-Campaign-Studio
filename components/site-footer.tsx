import Link from "next/link";
import { footerColumns, getSettings } from "@/lib/data";
import { Mark } from "./icons";

const LEGAL = [
  { href: "/rules", label: "Rules" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" }
];

export async function SiteFooter() {
  const settings = await getSettings();
  const columns = footerColumns(settings);
  const name = settings.site_name || "Historical Campaign Studio";
  return (
    <footer data-theme="dark" className="mt-24 border-t border-line bg-paper text-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5">
            <Mark size={30} />
            <span className="font-display text-2xl font-bold">{name}</span>
          </div>
          {settings.footer_blurb && <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{settings.footer_blurb}</p>}
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-xl">{col.title}</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              {col.links.map((l) => (
                <li key={l.label + l.url}>
                  {l.url.startsWith("/") ? (
                    <Link href={l.url} className="text-muted hover:text-ink">
                      {l.label}
                    </Link>
                  ) : (
                    <a href={l.url} target="_blank" rel="noreferrer noopener" className="text-muted hover:text-ink">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5 text-sm text-muted sm:px-8">
          <p>
            © {new Date().getFullYear()} {name}. Not affiliated with Roblox Corporation.
          </p>
          <nav aria-label="Rules and policies">
            <ul className="flex gap-5">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
