import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // No plugins, no <base> hijacking, never framed. Scripts are not restricted here: Next inlines its own.
  { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Public screenshots and banners are served from /media/<key> (app/media); only those may be resized.
  images: { localPatterns: [{ pathname: "/media/**", search: "" }] },
  // Battle reviews read Natural Earth outlines from world-atlas at request time (lib/geo.ts); the
  // /battles world map's land is prerendered at build time (app/war-land.svg).
  outputFileTracingIncludes: {
    "/war-land.svg": ["./node_modules/world-atlas/land-110m.json"],
    "/battles/*": ["./node_modules/world-atlas/land-50m.json", "./node_modules/world-atlas/land-10m.json"]
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Links from the old Express site keep working.
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/login.html", destination: "/login", permanent: true },
      { source: "/account.html", destination: "/account", permanent: true },
      { source: "/dashboard.html", destination: "/dashboard", permanent: true },
      { source: "/thread/:id", destination: "/forum/thread/:id", permanent: true },
      // The navigation editor's tabs and the page builder's pages are gone; their links land on the fixed pages.
      { source: "/t/factions", destination: "/factions", permanent: true },
      { source: "/t/forums", destination: "/forum", permanent: true },
      { source: "/t/announcements", destination: "/announcements", permanent: true },
      { source: "/t/games", destination: "/games", permanent: true },
      { source: "/p/:slug", destination: "/:slug", permanent: true }
    ];
  }
};

export default nextConfig;
