/** Starting patch notes for a release: one bullet per finished task, in the order given. */
export function draftNotes(tasks: { title: string; area: string }[]): string {
  if (tasks.length === 0) return "";
  const bullets = tasks.map((t) => `- ${t.title.replace(/\s+/g, " ").trim()}`);
  return `## Changes\n\n${bullets.join("\n")}\n`;
}
