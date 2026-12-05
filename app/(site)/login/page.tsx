import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Contours } from "@/components/contours";
import { DiscordIcon, Mark } from "@/components/icons";
import { Notice, buttonClass } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { isConfigured, safeNext } from "@/lib/oauth";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  state_mismatch: "That sign-in link expired or was opened in another browser. Start again below.",
  cancelled: "Sign-in was cancelled on Discord. Start again whenever you're ready.",
  discord_failed: "Discord didn't confirm who you are. Try again in a moment.",
  discord_not_configured: "Discord sign-in isn't set up on this server yet. An administrator needs to add the Discord app keys.",
  discord_only: "Members sign in with Discord. Google and Roblox can be linked from your account page afterwards.",
  must_be_signed_in: "Sign in first, then link other accounts from your account page.",
  unknown_provider: "That sign-in method isn't supported.",
  signups_closed: "New sign-ups are closed for now. Existing members can still sign in; check the Discord for when they reopen."
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  if (await getCurrentUser()) redirect(next);

  const settings = await getSettings();
  const error = typeof sp.error === "string" ? ERRORS[sp.error] || "Sign-in didn't finish. Try again." : null;
  const ready = isConfigured("discord");

  return (
    <div className="relative overflow-hidden">
      <Contours seed={19} hills={[[300, 300, 9], [1100, 200, 8]]} className="absolute inset-0 h-full w-full" />
      <div className="relative mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-5 py-16">
        <div className="w-full max-w-md rounded-xl border border-line bg-raised p-8 shadow-[0_24px_60px_-30px_rgb(18_32_43/0.45)] sm:p-10">
          <Mark size={40} className="text-ink" />
          <h1 className="mt-5 text-4xl">Sign in to {settings.site_name}</h1>
          <p className="mt-3 text-muted">
            Use your Discord account. Your first sign-in creates your service record; you can link Roblox and Google to it
            afterwards.
          </p>
          {error && (
            <div className="mt-6">
              <Notice tone="error">{error}</Notice>
            </div>
          )}
          {ready ? (
            <a
              href={`/auth/discord/start?next=${encodeURIComponent(next)}`}
              className={`${buttonClass("signal", "lg")} mt-8 w-full`}
            >
              <DiscordIcon size={20} /> Continue with Discord
            </a>
          ) : (
            <div className="mt-8">
              <Notice>Discord sign-in isn&apos;t configured. Add DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET to the server environment.</Notice>
            </div>
          )}
          <p className="mt-6 text-sm text-muted">
            We only read your Discord username and avatar. Nothing is posted on your behalf.
          </p>
        </div>
      </div>
    </div>
  );
}
