import { Markdown } from "@/components/markdown";
import { ButtonLink, Empty, PageTitle } from "@/components/ui";
import { can, getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { FIXED_PAGES, type FixedPage } from "@/lib/fixed-pages";
import { PERMISSIONS } from "@/lib/permissions";

/** Rules, Privacy or Terms: Markdown from Settings, rendered safely. */
export async function FixedPageView({ page }: { page: FixedPage }) {
  const [me, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const { key, title, lead } = FIXED_PAGES[page];
  const text = settings[key]?.trim();
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <PageTitle
        title={title}
        lead={lead}
        actions={
          can(me, PERMISSIONS.SETTINGS_MANAGE) && (
            <ButtonLink href="/dashboard/settings#pages" variant="ghost" size="sm">
              Edit in Settings
            </ButtonLink>
          )
        }
      />
      <div className="mt-10">
        {text ? <Markdown source={text} /> : <Empty title="Not written yet">Staff can add this page in Settings.</Empty>}
      </div>
    </div>
  );
}
