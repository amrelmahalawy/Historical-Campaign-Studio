/*
  Writes lib/war/scenes/index.generated.ts: every scene module in
  lib/war/scenes, by record id, with its kind and an import() that loads it.
  Each scene stays its own chunk, so adding one never grows a page's first
  load. Run before dev, build, test and typecheck (package.json); the output
  is gitignored.

  A scene module is lib/war/scenes/<record id>.ts whose default export is a
  Scene, declared as `const scene: Scene = {`. Its kind is the object's own
  top-level `kind: "tactical"` (or operational, naval, air, command), not the
  first such word in the file: a battle marker's `kind: "air"` must not count.
  tests/war.test.ts checks it matches.
*/
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lib", "war", "scenes");
const out = path.join(dir, "index.generated.ts");

const files = readdirSync(dir)
  .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts") && !f.startsWith("_") && f !== "index.generated.ts")
  .sort();

const rows = [];
for (const f of files) {
  const id = f.slice(0, -3);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error(`war-index: ${f} is not a kebab-case record id`);
  const src = readFileSync(path.join(dir, f), "utf8");
  const at = src.search(/\bconst scene\s*:\s*Scene\s*=\s*\{/);
  if (at < 0) throw new Error(`war-index: ${f} has no "const scene: Scene = {"`);
  const kind = /^ {2}kind:\s*"(tactical|operational|naval|air|command)"/m.exec(src.slice(at))?.[1];
  if (!kind) throw new Error(`war-index: ${f} has no scene kind`);
  rows.push(`  ${JSON.stringify(id)}: { kind: ${JSON.stringify(kind)}, load: () => import(${JSON.stringify(`./${id}`)}) }`);
}

const text = `// Written by scripts/war-index.mjs from the files in this folder. Do not edit; it is rebuilt before dev, build, test and typecheck.
import type { Kind, Scene } from "../types";

export const SCENE_INDEX: Record<string, { kind: Kind; load: () => Promise<{ default: Scene }> }> = {
${rows.join(",\n")}
};
`;

let before = "";
try {
  before = readFileSync(out, "utf8");
} catch {}
if (before !== text) writeFileSync(out, text);
console.log(`war-index: ${rows.length} scene${rows.length === 1 ? "" : "s"}`);
