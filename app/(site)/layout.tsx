import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import { getSettings, getTheme } from "@/lib/data";
import { isSafeUrl } from "@/lib/validate";

const TONES: Record<string, string> = {
  info: "bg-sea text-paper",
  alert: "bg-alert text-paper",
  ok: "bg-ok text-paper",
  signal: "bg-signal text-on-signal"
};

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [me, theme, settings] = await Promise.all([getCurrentUser(), getTheme(), getSettings()]);
  const notice = settings.banner_enabled === "1" && settings.banner_text ? settings.banner_text : null;
  const noticeLink = notice && settings.banner_link && isSafeUrl(settings.banner_link) ? settings.banner_link : null;
  return (
    <div className="flex min-h-dvh flex-col">
      {notice && (
        <div role="status" className={`px-4 py-2 text-center text-[0.95rem] ${TONES[settings.banner_tone] || TONES.info}`}>
          {notice}
          {noticeLink && (
            <Link href={noticeLink} className="ml-2 font-medium underline underline-offset-2">
              Read more
            </Link>
          )}
        </div>
      )}
      <SiteHeader me={me} theme={theme} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
