/**
 * Catalogue dates are ISO strings that may stop at the month or the year
 * ("1940-06", "1945"). These widen them to the first or last day they can
 * mean, so they compare as plain strings, and write them out for people.
 */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The first day a date can mean: "1940-06" -> "1940-06-01". */
export function startOf(d: string): string {
  const [y, m = "01", day = "01"] = d.split("-");
  return `${y}-${m}-${day}`;
}

/** The last day a date can mean: "1940-06" -> "1940-06-31" (a sortable upper bound, not a real day). */
export function endOf(d: string): string {
  const [y, m = "12", day = "31"] = d.split("-");
  return `${y}-${m}-${day}`;
}

export const yearOf = (d: string) => Number(d.slice(0, 4));

export function isIsoDate(d: string): boolean {
  if (!/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/.test(d)) return false;
  const [y, m, day] = d.split("-").map(Number);
  if (day === undefined) return true;
  return new Date(Date.UTC(y, m - 1, day)).getUTCDate() === day;
}

/** "1 September 1939", "June 1940" or "1945". */
export function formatDate(d: string): string {
  const [y, m, day] = d.split("-");
  if (!m) return y;
  const month = MONTHS[Number(m) - 1];
  return day ? `${Number(day)} ${month} ${y}` : `${month} ${y}`;
}

/** "1 September – 6 October 1939", "June 1940 – May 1943", "19 October 1940". */
export function formatSpan(start: string, end: string): string {
  if (start === end) return formatDate(start);
  const a = formatDate(start);
  const b = formatDate(end);
  // Drop a repeated year from the start when both carry the same one.
  if (start.slice(0, 4) === end.slice(0, 4) && start.length > 4 && end.length > 4) return `${a.replace(/ \d{4}$/, "")} – ${b}`;
  return `${a} – ${b}`;
}
