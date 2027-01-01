import Image from "next/image";
import { rackRows, rackWidth } from "@/lib/medals/rules";

/*
  Ribbons drawn at real ribbon proportions (35:10, so 70 x 20 px by default), the picture
  cropped to fill the bar. Without a picture the bar is the medal's colour with two pale
  stripes. Works in server and client components.
*/

export const RIBBON_RATIO = 35 / 10;

export type RibbonLook = {
  medalId?: number;
  name: string;
  color: string;
  ribbon: { key: string } | null;
  /** A picture that isn't stored yet (an upload preview). Wins over `ribbon`. */
  src?: string | null;
  /** Times awarded: repeats show as small stars on the bar. */
  count?: number;
  /** Tooltip; defaults to the name. */
  title?: string;
};

export function fallbackRibbon(color: string) {
  return `linear-gradient(90deg, ${color} 0 30%, #f2ead2 30% 38%, ${color} 38% 62%, #f2ead2 62% 70%, ${color} 70%)`;
}

export function Ribbon({ r, width = 70 }: { r: RibbonLook; width?: number }) {
  const height = Math.round(width / RIBBON_RATIO);
  const stars = Math.min(Math.max((r.count ?? 1) - 1, 0), 4);
  const src = r.src || (r.ribbon ? `/media/${r.ribbon.key}` : null);
  return (
    <span
      role="img"
      aria-label={r.title || r.name}
      title={r.title || r.name}
      className="relative inline-block shrink-0 overflow-hidden rounded-[1px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25),0_1px_1px_rgb(0_0_0/0.25)]"
      style={{ width, height, background: src ? undefined : fallbackRibbon(r.color) }}
    >
      {src &&
        (src.startsWith("/media/") ? (
          <Image src={src} alt="" width={width} height={height} sizes={`${width}px`} className="h-full w-full object-cover" />
        ) : (
          // An upload preview (blob: URL) can't go through the image optimiser.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        ))}
      {stars > 0 && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center gap-px text-[0.55rem] leading-none text-[#e9c46a] [text-shadow:0_0_1px_#3a2a00]">
          {"★".repeat(stars)}
        </span>
      )}
    </span>
  );
}

/** A rack: full rows of three (four once it grows long), the short row on top and centred. */
export function RibbonRack({ ribbons, width = 70, perRow, className }: { ribbons: RibbonLook[]; width?: number; perRow?: number; className?: string }) {
  if (!ribbons.length) return null;
  const rows = rackRows(ribbons, perRow ?? rackWidth(ribbons.length));
  return (
    <ul aria-label="Ribbons" className={`inline-flex flex-col items-center gap-[2px] ${className ?? ""}`}>
      {rows.map((row, i) => (
        <li key={i} className="flex justify-center gap-[2px]">
          {row.map((r, j) => (
            <Ribbon key={r.medalId ?? `${i}-${j}`} r={r} width={width} />
          ))}
        </li>
      ))}
    </ul>
  );
}
