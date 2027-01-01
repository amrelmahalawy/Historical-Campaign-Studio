/*
  The /battles world map's land, globe and graticule as one static SVG,
  built at build time and cached, so the page's HTML carries only the marks
  (lib/geo.ts, warLandSvg).
*/
import { warLandSvg } from "@/lib/geo";

export const dynamic = "force-static";

export function GET() {
  return new Response(warLandSvg(), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"
    }
  });
}
