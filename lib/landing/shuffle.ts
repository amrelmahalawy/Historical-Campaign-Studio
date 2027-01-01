/*
  The War room shuffles through the campaigns on its own. These pick which
  one comes next; `rand` is injected (Math.random in the page) so the order
  can be tested.
*/

/** Any one of `all`. Undefined only when `all` is empty. */
export function pickCampaign<T>(all: readonly T[], rand: () => number): T | undefined {
  if (all.length === 0) return undefined;
  return all[Math.min(all.length - 1, Math.floor(rand() * all.length))];
}

/** A random campaign other than `current`. With fewer than two to choose from, `current` stays. */
export function nextCampaign<T>(current: T, all: readonly T[], rand: () => number): T {
  return pickCampaign(
    all.filter((c) => c !== current),
    rand
  ) ?? current;
}
