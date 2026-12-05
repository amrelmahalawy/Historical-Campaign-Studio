import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Courier_Prime } from "next/font/google";
import { getSettings, getTheme } from "@/lib/data";
import "./globals.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap"
});
const sans = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow", display: "swap" });
const record = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-courier-prime", display: "swap" });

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
    <html lang="en" data-theme={theme} className={`${display.variable} ${sans.variable} ${record.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
