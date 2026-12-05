/** The three fixed pages whose Markdown text is edited in Settings. */
export const FIXED_PAGES = {
  rules: { key: "page_rules", title: "Community rules", lead: "How members are expected to behave, in game and on the site." },
  privacy: { key: "page_privacy", title: "Privacy policy", lead: "What the site stores about you and why." },
  terms: { key: "page_terms", title: "Terms of service", lead: "The terms for using the site and playing the games." }
} as const;

export type FixedPage = keyof typeof FIXED_PAGES;
