import type { Metadata } from "next";
import { Big_Shoulders_Stencil, Public_Sans } from "next/font/google";
import { getSettings, getTheme } from "@/lib/data";
import "./globals.css";

/*
  Two families. Big Shoulders Stencil for headings: a condensed stencil, the
  lettering of crates, vehicle markings and field-order covers. Public Sans
  for everything else: a plain, sturdy face made for government documents.
*/
const display = Big_Shoulders_Stencil({
  subsets: ["latin"],
  axes: ["opsz"],
  // No metric overrides exist for this face; fall back to a narrow system face instead.
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "sans-serif"],
  variable: "--font-stencil",
  // "optional", not "swap": the stencil is much narrower than any fallback, so a
  // late swap would reflow every heading. It is preloaded, so it nearly always
  // arrives inside the short block period; when it doesn't, that page view
  // keeps the fallback and the next one has it from cache.
  display: "optional"
});
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const name = s.site_name || "Historical Campaign Studio";
  return {
    title: { default: name, template: `%s | ${name}` },
    description: s.hero_subtitle || undefined
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const theme = await getTheme();
  return (
    <html lang="en" data-theme={theme} className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
