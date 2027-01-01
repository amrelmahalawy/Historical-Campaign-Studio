import type { MetadataRoute } from "next";

// Install metadata for phones and desktop browsers. The icons are the brand tiles in public/brand.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Historical Campaign Studio",
    short_name: "HCS",
    start_url: "/",
    display: "standalone",
    background_color: "#0d1820",
    theme_color: "#0d1820",
    icons: [
      { src: "/brand/hcs-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/hcs-icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/hcs-app-icon.svg", sizes: "any", type: "image/svg+xml" }
    ]
  };
}
