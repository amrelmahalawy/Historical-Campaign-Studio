import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 18, children, ...props }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const BellIcon = (p: P) => (
  <Svg {...p}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
    <path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
  </Svg>
);
export const SunIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Svg>
);
export const MoonIcon = (p: P) => (
  <Svg {...p}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </Svg>
);
export const MenuIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);
export const CloseIcon = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const ChevronIcon = (p: P) => (
  <Svg {...p}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);
export const ExternalIcon = (p: P) => (
  <Svg {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Svg>
);
export const PinIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Svg>
);
export const LockIcon = (p: P) => (
  <Svg {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);
export const PlayIcon = (p: P) => (
  <Svg {...p}>
    <path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none" />
  </Svg>
);
export const GripIcon = (p: P) => (
  <Svg {...p}>
    <path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" strokeWidth={3} />
  </Svg>
);

/*
  The HCS mark: a compass rose, the one fixed thing on every campaign map. Eight split
  points (the north needle in signal amber) inside a ring marked every 5 degrees.
  Standalone copies (colour, dark, black, white, lockups with the name, app icons) are
  in public/brand. Drawn on a 64-unit grid centred on (32, 32).
*/
const ROSE = {
  ticks: "M58.8 32L55.6 32M58.7 34.34L57.6 34.24M58.39 36.65L57.31 36.46M57.89 38.94L56.82 38.65M57.18 41.17L56.15 40.79M56.29 43.33L55.29 42.86M55.21 45.4L54.26 44.85M53.95 47.37L53.05 46.74M52.53 49.23L51.69 48.52M50.95 50.95L49.54 49.54M49.23 52.53L48.52 51.69M47.37 53.95L46.74 53.05M45.4 55.21L44.85 54.26M43.33 56.29L42.86 55.29M41.17 57.18L40.79 56.15M38.94 57.89L38.65 56.82M36.65 58.39L36.46 57.31M34.34 58.7L34.24 57.6M32 58.8L32 55.6M29.66 58.7L29.76 57.6M27.35 58.39L27.54 57.31M25.06 57.89L25.35 56.82M22.83 57.18L23.21 56.15M20.67 56.29L21.14 55.29M18.6 55.21L19.15 54.26M16.63 53.95L17.26 53.05M14.77 52.53L15.48 51.69M13.05 50.95L14.46 49.54M11.47 49.23L12.31 48.52M10.05 47.37L10.95 46.74M8.79 45.4L9.74 44.85M7.71 43.33L8.71 42.86M6.82 41.17L7.85 40.79M6.11 38.94L7.18 38.65M5.61 36.65L6.69 36.46M5.3 34.34L6.4 34.24M5.2 32L8.4 32M5.3 29.66L6.4 29.76M5.61 27.35L6.69 27.54M6.11 25.06L7.18 25.35M6.82 22.83L7.85 23.21M7.71 20.67L8.71 21.14M8.79 18.6L9.74 19.15M10.05 16.63L10.95 17.26M11.47 14.77L12.31 15.48M13.05 13.05L14.46 14.46M14.77 11.47L15.48 12.31M16.63 10.05L17.26 10.95M18.6 8.79L19.15 9.74M20.67 7.71L21.14 8.71M22.83 6.82L23.21 7.85M25.06 6.11L25.35 7.18M27.35 5.61L27.54 6.69M29.66 5.3L29.76 6.4M32 5.2L32 8.4M34.34 5.3L34.24 6.4M36.65 5.61L36.46 6.69M38.94 6.11L38.65 7.18M41.17 6.82L40.79 7.85M43.33 7.71L42.86 8.71M45.4 8.79L44.85 9.74M47.37 10.05L46.74 10.95M49.23 11.47L48.52 12.31M50.95 13.05L49.54 14.46M52.53 14.77L51.69 15.48M53.95 16.63L53.05 17.26M55.21 18.6L54.26 19.15M56.29 20.67L55.29 21.14M57.18 22.83L56.15 23.21M57.89 25.06L56.82 25.35M58.39 27.35L57.31 27.54M58.7 29.66L57.6 29.76",
  interFull: "M32 32L29.45 29.45L42.61 21.39ZM32 32L34.55 29.45L42.61 42.61ZM32 32L34.55 34.55L21.39 42.61ZM32 32L29.45 34.55L21.39 21.39Z",
  interShade: "M32 32L34.55 34.55L42.61 21.39ZM32 32L29.45 34.55L42.61 42.61ZM32 32L29.45 29.45L21.39 42.61ZM32 32L34.55 29.45L21.39 21.39Z",
  full: "M32 32L32 26.8L56 32ZM32 32L37.2 32L32 56ZM32 32L32 37.2L8 32Z",
  shade: "M32 32L32 37.2L56 32ZM32 32L26.8 32L32 56ZM32 32L32 26.8L8 32Z",
  north: "M32 32L26.8 32L32 8Z",
  northShade: "M32 32L37.2 32L32 8Z"
};
// Solid shades mixed with the page ground, so overlapping points never show through each other.
const SHADE = { fill: "color-mix(in srgb, currentColor 45%, var(--paper))" };
const NORTH_SHADE = { fill: "color-mix(in srgb, var(--signal) 45%, var(--paper))" };

export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="1 1 62 62" aria-hidden className={className}>
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path fill="none" stroke="currentColor" strokeWidth="1" d={ROSE.ticks} />
      <path fill="currentColor" d={ROSE.interFull} />
      <path style={SHADE} d={ROSE.interShade} />
      <path fill="currentColor" d={ROSE.full} />
      <path style={SHADE} d={ROSE.shade} />
      <path fill="var(--signal)" d={ROSE.north} />
      <path style={NORTH_SHADE} d={ROSE.northShade} />
      <circle cx="32" cy="32" r="2.2" fill="var(--signal)" />
    </svg>
  );
}

export function DiscordIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M19.6 5.3A17 17 0 0 0 15.4 4l-.5 1.1a15.6 15.6 0 0 0-5.8 0L8.6 4a17 17 0 0 0-4.2 1.3C1.7 9.3 1 13.2 1.3 17a17 17 0 0 0 5.2 2.6l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a12.2 12.2 0 0 0 11.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a17 17 0 0 0 5.2-2.6c.4-4.4-.7-8.3-3.1-11.7ZM8.5 14.7c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Zm7 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Z" />
    </svg>
  );
}
