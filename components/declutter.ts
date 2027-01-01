/**
 * Keeps a battle map's labels from overlapping each other or what sits on
 * the map (the War room's headline, buttons and combat log, the faction
 * pins). Used by the War room (war-room.tsx) and a record's map
 * (record-theatre.tsx) whenever the map is fitted again.
 *
 * Labels carry their priority in `data-label`: objectives 5, beaches 4,
 * towns 3, sea and region names 2, historical features 1 (campaign-map.tsx
 * and feature-layer.tsx). Higher priorities are placed first; a label that
 * would touch one already placed tries the other side of its dot
 * (`data-flippable`) and is otherwise hidden (`data-hidden`). A hidden
 * town or feature keeps its dot, and its name stays in its tooltip. A town
 * or feature marked `data-dupe` (the other of a pair sharing a name shows it,
 * see feature-layer.tsx) never shows its own name. Labels keep GAP px apart,
 * so two names never read as one.
 *
 * Installation footprints the features layer has drawn (setPlans) are
 * obstacles too: a label tries the side of its dot that is clear of them,
 * and when neither is (a name over its own airfield) it stays on a plate in
 * the map's land colour (`data-plate`) so the drawing under it can't eat a letter.
 */
import { boxHitsShape, type Box, type Shape } from "@/lib/war/map-items";

/** The least space between two labels, or a label and a line of text on the map (px). */
export const GAP = 4;

const plans = new WeakMap<HTMLElement, Shape[]>();

/** The footprints the features layer last drew on this stage, in stage px (feature-layer.tsx). */
export function setPlans(stage: HTMLElement, shapes: Shape[]) {
  plans.set(stage, shapes);
}

/** Below this stage width, feature names are never shown: only their symbols (names stay in the tooltips). */
const SMALL = 640;

export function declutter(root: HTMLElement, stage: HTMLElement) {
  const labels = [...stage.querySelectorAll<HTMLElement>("[data-label]")];
  for (const l of labels) {
    l.removeAttribute("data-flip");
    l.removeAttribute("data-hidden");
    l.removeAttribute("data-plate");
  }
  const box = stage.getBoundingClientRect();
  if (!box.width) return;
  // Pins near the right edge put their name on the left.
  for (const pin of stage.querySelectorAll<HTMLElement>(".faction-pin")) {
    pin.removeAttribute("data-flip");
    if (pin.getBoundingClientRect().right > box.right - 12) pin.setAttribute("data-flip", "");
  }
  // Text counts line by line, so a label can sit beside a short line.
  const lines = (e: Element) => {
    if (e.tagName !== "H1" && e.tagName !== "P") return [e.getBoundingClientRect()];
    const r = document.createRange();
    r.selectNodeContents(e);
    return [...r.getClientRects()];
  };
  const kept = [...root.querySelectorAll<HTMLElement>(".war-copy :is(h1, p, a, button), .war-log")].filter((e) => e.offsetParent !== null).flatMap(lines);
  // Names drawn into a map's own SVG (a review's places and arrows, review-stage.tsx), except a phase not yet on show.
  for (const e of stage.querySelectorAll("[data-keep]")) {
    if (e.closest('[data-state="next"]')) continue;
    const r = e.getBoundingClientRect();
    if (r.width && r.height) kept.push(r);
  }
  const outside = (r: DOMRect) => r.right < box.left || r.left > box.right || r.bottom < box.top || r.top > box.bottom;
  const hits = (r: DOMRect) => !outside(r) && kept.some((k) => r.left < k.right + GAP && r.right > k.left - GAP && r.top < k.bottom + GAP && r.bottom > k.top - GAP);
  // Faction pins under the headline or the log step aside (the battle still reads their sides).
  for (const pin of stage.querySelectorAll<HTMLElement>(".faction-pin")) {
    pin.removeAttribute("data-hidden");
    const target = pin.querySelector("[data-obstacle]");
    if (!target || pin.offsetParent === null) continue;
    const r = target.getBoundingClientRect();
    if (hits(r)) pin.setAttribute("data-hidden", "");
    else kept.push(r);
  }
  const small = box.width < SMALL;
  // A label cut by the map's edge reads as a different word ("alognes"): it moves or goes, like one that collides.
  const cut = (r: DOMRect) => !outside(r) && (r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom);
  const blocked = (r: DOMRect) => hits(r) || cut(r);
  // Each label's own box: for a town or feature, the name (and its dot), not the whole hit area.
  const rect = (l: HTMLElement) => (l.querySelector("[data-label-box]") ?? l).getBoundingClientRect();
  // Footprints: only the name counts (a dot sits on its own installation by design).
  const shapes = plans.get(stage) ?? [];
  const ox = box.left + stage.clientLeft;
  const oy = box.top + stage.clientTop;
  const onPlan = (l: HTMLElement) => {
    if (!shapes.length) return false;
    const n = (l.querySelector(".nm-feature-name, .nm-town-name") ?? l).getBoundingClientRect();
    const b: Box = { l: n.left - ox, t: n.top - oy, r: n.right - ox, b: n.bottom - oy };
    return shapes.some((s) => boxHitsShape(b, s, 1));
  };
  labels.sort((a, b) => Number(b.dataset.label) - Number(a.dataset.label));
  for (const l of labels) {
    // A town or feature whose name the other of its same-name pair already shows (feature-layer.tsx): only its dot stays.
    const dupe = l.hasAttribute("data-dupe");
    if (dupe || (small && l.dataset.label === "1")) {
      l.setAttribute("data-hidden", "");
      const dot = l.querySelector("[data-dot]");
      if (dot) kept.push(dot.getBoundingClientRect());
      continue;
    }
    // Its own side first, then the other: the first clear of labels and footprints, else the first clear of labels (on a plate).
    const sides = l.hasAttribute("data-flippable") ? [false, true] : [false];
    const tried: { flip: boolean; r: DOMRect; free: boolean; plain: boolean }[] = [];
    for (const flip of sides) {
      l.toggleAttribute("data-flip", flip);
      const r = rect(l);
      const free = !blocked(r);
      tried.push({ flip, r, free, plain: free && !onPlan(l) });
      if (free && tried.at(-1)!.plain) break;
    }
    const pick = tried.find((s) => s.free && s.plain) ?? tried.find((s) => s.free) ?? tried[0];
    l.toggleAttribute("data-flip", pick.flip);
    const r = pick.r;
    if (pick.free && !pick.plain) l.setAttribute("data-plate", "");
    if (!pick.free) {
      l.setAttribute("data-hidden", "");
      // Its dot stays on the map: later names keep off it.
      const dot = l.querySelector("[data-dot]");
      if (dot) kept.push(dot.getBoundingClientRect());
      continue;
    }
    if (!outside(r)) kept.push(r);
  }
}
