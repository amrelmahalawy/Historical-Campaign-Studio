export const GAME_STATUS = {
  announced: "Announced",
  in_development: "In development",
  early_access: "Early access",
  released: "Released",
  retired: "Retired"
} as const;
export type GameStatus = keyof typeof GAME_STATUS;

export const RELEASE_KIND = { release: "Release", hotfix: "Hotfix", devlog: "Devlog" } as const;
export type ReleaseKind = keyof typeof RELEASE_KIND;
