import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The battle atlas reads Natural Earth outlines from world-atlas at request time (lib/geo.ts).
  outputFileTracingIncludes: {
    "/battles": ["./node_modules/world-atlas/countries-110m.json"],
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
