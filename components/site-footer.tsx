import Link from "next/link";
import { footerColumns, getSettings } from "@/lib/data";
import { Contours } from "./contours";
import { Mark } from "./icons";

export async function SiteFooter() {
  const settings = await getSettings();
  const columns = footerColumns(settings);
  return (
    <footer className="relative mt-24 overflow-hidden bg-night text-[#c9d4d6] [--contour:#22384a]">
      <Contours seed={41} hills={[[1180, 120, 8], [240, 520, 7]]} className="absolute inset-0 h-full w-full" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5 text-[#eef2ee]">
            <Mark size={28} />
            <span className="font-display text-xl font-semibold tracking-wide">{settings.site_name}</span>
          </div>
          {settings.footer_blurb && <p className="mt-3 text-[0.95rem] leading-relaxed text-[#9fb0b6]">{settings.footer_blurb}</p>}
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-lg text-[#eef2ee]">{col.title}</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem]">
              {col.links.map((l) => (
                <li key={l.label + l.url}>
                  {l.url.startsWith("/") ? (
                    <Link href={l.url} className="text-[#9fb0b6] hover:text-[#eef2ee]">
                      {l.label}
                    </Link>
                  ) : (
                    <a href={l.url} target="_blank" rel="noreferrer noopener" className="text-[#9fb0b6] hover:text-[#eef2ee]">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="relative border-t border-white/8">
        <p className="mx-auto max-w-7xl px-5 py-5 text-sm text-[#7d8f96] sm:px-8">
          © {new Date().getFullYear()} {settings.site_name}. Not affiliated with Roblox Corporation.
        </p>
      </div>
    </footer>
  );
}
