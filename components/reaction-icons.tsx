import type { ReactionKind } from "@/lib/social/rules";

/*
  The four reactions, drawn in-house in the same line style as components/icons.tsx: a peaked
  service cap for a salute, a medal on its ribbon, a pennant on its staff, and a laughing
  mouth under creased eyes. No emoji.
*/

type P = { size?: number; className?: string };

function Glyph({ size = 18, className, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function SaluteGlyph(p: P) {
  return (
    <Glyph {...p}>
      {/* Crown of a peaked cap, its band and badge, and the peak. */}
      <path d="M4 13.5c0-3.6 3.6-6.5 8-6.5s8 2.9 8 6.5" />
      <path d="M4 13.5h16v2.2H4z" />
      <path d="M12 9.6v1.8" />
      <path d="M5 15.7c1.2 2 4 2.8 7.5 2.2 2.6-.4 4.3-1.2 5.5-2.2" />
    </Glyph>
  );
}

export function MedalGlyph(p: P) {
  return (
    <Glyph {...p}>
      <path d="M8 3h8l-2.2 6.6h-3.6z" />
      <path d="M10.2 3l1.8 6.6M13.8 3 12 9.6" />
      <circle cx="12" cy="15" r="5" />
      <path d="m12 12.4.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z" />
    </Glyph>
  );
}

export function FlagGlyph(p: P) {
  return (
    <Glyph {...p}>
      <path d="M5 21V3.5" />
      <path d="M5 4h13l-3 4 3 4H5" />
      <circle cx="5" cy="3" r=".6" fill="currentColor" />
    </Glyph>
  );
}

export function LaughGlyph(p: P) {
  return (
    <Glyph {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 10c.6-1 1.8-1 2.4 0M14.1 10c.6-1 1.8-1 2.4 0" />
      <path d="M7.5 13.5h9c-.4 2.6-2.3 4.2-4.5 4.2s-4.1-1.6-4.5-4.2z" />
    </Glyph>
  );
}

export const REACTION_GLYPHS: Record<ReactionKind, (p: P) => React.ReactNode> = {
  salute: SaluteGlyph,
  medal: MedalGlyph,
  flag: FlagGlyph,
  laugh: LaughGlyph
};
