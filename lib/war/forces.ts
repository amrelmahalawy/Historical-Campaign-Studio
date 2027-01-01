/**
 * Who fights whom, and what colour each force is drawn in (spec §11).
 *
 * Only pairs listed in a record's `enemies` fight, so co-belligerents never
 * do (Germany and the USSR both invade Poland in 1939, not each other), and
 * civilians are never anyone's target. Pure: used by the engine, the pages
 * and the tests.
 */
import type { Bloc, ForceDef } from "./types";

export type Tone = "allied" | "axis" | "resistance" | "civilian" | "neutral" | "violet" | "ochre";

/** True only when `a` and `b` are a listed pair of enemies, in either order. */
export function fights(meta: { enemies: readonly (readonly [string, string])[] }, a: string, b: string): boolean {
  if (a === b) return false;
  return meta.enemies.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** The colour a force is drawn in. Allied blue and Axis red belong to those blocs only. */
export function toneOf(force: Pick<ForceDef, "bloc" | "tone">): Tone {
  switch (force.bloc) {
    case "allies":
      return "allied";
    case "axis":
      return "axis";
    case "resistance":
      return "resistance";
    case "civilians":
      return "civilian";
    case "neutral":
      return "neutral";
    case "other":
      return force.tone ?? "violet";
  }
}

export const BLOC_LABEL: Record<Bloc, string> = {
  allies: "Allies",
  axis: "Axis",
  resistance: "Resistance",
  civilians: "Civilians",
  neutral: "Neutral",
  other: "Outside the Allied and Axis blocs"
};

/** The map legend for a record: each force by name, in its tone. */
export function legend(forces: readonly ForceDef[]): { label: string; tone: Tone }[] {
  return forces.map((f) => ({ label: f.name, tone: toneOf(f) }));
}

/**
 * The tones as colours, for places CSS variables can't reach (the battle
 * engine writes colours into SVG). `dark` is for the War room's dark maps,
 * `light` for the light theme. The same values are in globals.css.
 */
export const TONE_HEX: Record<Tone, { light: string; dark: string }> = {
  allied: { light: "#3f6fa8", dark: "#7ea6d6" },
  axis: { light: "#9c3328", dark: "#e07a63" },
  resistance: { light: "#2e7a4c", dark: "#7cc193" },
  civilian: { light: "#6b665c", dark: "#b5ada0" },
  neutral: { light: "#4f6672", dark: "#9db4bf" },
  violet: { light: "#6a4ba6", dark: "#b7a0e0" },
  ochre: { light: "#7f6224", dark: "#c9ab68" }
};

/** The forces a force fights in a record, by name. */
export function opponents(meta: { forces: readonly ForceDef[]; enemies: readonly (readonly [string, string])[] }, id: string): string[] {
  return meta.forces.filter((f) => fights(meta, id, f.id)).map((f) => f.name);
}
