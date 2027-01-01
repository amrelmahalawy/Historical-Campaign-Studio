/*
  The timeline clock of the operational and command scenes
  (components/scene-clock.ts, plan Task 8b), driven by hand: a fake frame
  queue stands in for requestAnimationFrame, so every phase it reaches can
  be checked as announced, none skipped.
*/
import { test } from "node:test";
import assert from "node:assert/strict";
// The clock touches document, requestAnimationFrame and performance only when used, so the fakes below can follow the import.
import { SceneClock } from "@/components/scene-clock";

type Cb = (t: number) => void;
let queue: Cb[] = [];
let now = 0;
const g = globalThis as unknown as Record<string, unknown>;
g.document = { addEventListener() {}, removeEventListener() {}, visibilityState: "visible" };
g.requestAnimationFrame = (cb: Cb) => (queue.push(cb), queue.length);
g.cancelAnimationFrame = () => {
  queue = [];
};

/** Runs frames of `dt` seconds until the clock rests or `max` seconds pass. */
function run(seconds: number, dt = 0.05) {
  const t0 = now;
  while (queue.length && now - t0 < seconds * 1000) {
    const q = queue;
    queue = [];
    now += dt * 1000;
    for (const cb of q) cb(now);
  }
}
g.performance = { now: () => now };

function clock(reduced = false) {
  const shown: number[] = [];
  const c = new SceneClock({ phases: 3, reduced, onFrame() {}, onPhase: (i) => shown.push(i), onPlaying() {} });
  return { c, shown };
}

test("play runs through every phase, announcing each, and from the last starts again at the first, announced", () => {
  const { c, shown } = clock();
  c.play();
  run(60);
  assert.deepEqual(shown, [1, 2]);
  assert.equal(c.isPlaying, false, "stops on the last phase");
  c.play();
  assert.deepEqual(shown, [1, 2, 0], "the return to the first phase is announced at once");
  run(60);
  assert.deepEqual(shown, [1, 2, 0, 1, 2]);
});

test("switching to reduced motion mid-morph announces the phase being reached, and none is skipped", () => {
  const { c, shown } = clock();
  c.play();
  run(2.5); // holding on phase 0, then into the morph to phase 1
  assert.deepEqual(shown, []);
  run(0.3);
  assert.equal(c.phase, 1, "on the way to phase 1");
  c.setReduced(true);
  assert.deepEqual(shown, [1], "phase 1 announced when the morph is cut short");
  run(60);
  assert.deepEqual(shown, [1, 2]);
});

test("reduced motion: play steps through the phases whole", () => {
  const { c, shown } = clock(true);
  c.play();
  run(60);
  assert.deepEqual(shown, [1, 2]);
});
