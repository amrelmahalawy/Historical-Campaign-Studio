import type { Campaign } from "@/lib/campaigns";
import type { Report } from "@/components/theatre";

/** Longest headline the War room shows under the "Live" tag. */
export const HEADLINE_MAX = 60;

/** Cut to `max` characters at a word boundary, with an ellipsis when anything was dropped. */
function cut(s: string, max = HEADLINE_MAX): string {
  const text = s.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  let out = "";
  for (const w of text.split(" ")) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > max - 1) break;
    out = next;
  }
  // A single word longer than the limit: hard cut.
  if (!out) out = text.slice(0, max - 1);
  return `${out.replace(/[,;:]$/, "")}…`;
}

/** The town a report is about: the longest name it mentions, so "Saint-Lô" never loses to a shorter town inside a longer one. */
function townIn(text: string, names: string[]): string | null {
  let best: string | null = null;
  for (const n of names) if (text.includes(n) && (!best || n.length > best.length)) best = n;
  return best;
}

/** One short sentence about a town, worded from what the report says happened there. */
function sentence(text: string, town: string): string {
  const captured = /^(.+?) capture /.exec(text);
  if (captured) {
    const who = captured[1];
    const s = `${town} falls to ${who}.`;
    return s.length <= HEADLINE_MAX ? s : `${town} changes hands.`;
  }
  if (/\b(bomb|shell|fire on|attack|barrage|strafe|engages|torpedo)/i.test(text)) return `${town} under fire.`;
  if (/\b(forced back|broken up|destroyed|sunk|shot up|routed|wrecked)/i.test(text)) return `Heavy fighting near ${town}.`;
  if (/\b(come ashore|move up|unloads|head for|bring up|lands|landing)/i.test(text)) return `Reinforcements move on ${town}.`;
  if (/\b(sighted|raid)/i.test(text)) return `Enemy movement near ${town}.`;
  return `Fighting around ${town}.`;
}

/**
 * The War room's headline. `reports` are in the order the battle sent them
 * (oldest first). Until a report names a town it is the campaign's opening;
 * after that it is a short sentence about the latest report that names an
 * objective, or failing that any town. Never longer than 60 characters.
 */
export function headline(reports: Report[], campaign: Pick<Campaign, "towns" | "opening">): string {
  const objectives = campaign.towns.filter((t) => t.objective).map((t) => t.name);
  const towns = campaign.towns.map((t) => t.name);
  for (const names of [objectives, towns]) {
    for (let i = reports.length - 1; i >= 0; i--) {
      const town = townIn(reports[i].text, names);
      if (town) return cut(sentence(reports[i].text, town));
    }
  }
  return cut(campaign.opening);
}
