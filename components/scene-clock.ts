/*
  The timeline of an operational or command scene (scene-operational.ts,
  scene-command.ts): which phase is shown, how far the map has morphed
  toward it and how far its arrows have grown.

  - Playing: each phase holds (its arrows grow), then the map morphs to the
    next; the last phase holds and play stops.
  - Stepping (buttons, scrubber, keys): a short glide to the chosen phase.
  - Reduced motion: no morph and no growing: each phase is shown whole,
    and play steps through them.
  - The frame loop runs only while something moves, and stops while the
    map is off screen (IntersectionObserver) or the tab is hidden; time
    spent away does not count.

  The clock never touches the DOM besides those observers: `onFrame` gets a
  Frame to draw, `onPhase` the phase on show (once per change).
*/

/** What to draw: the map `k` (0..1) of the way from phase `a` to phase `b`, phase `b`'s arrows `grow` (0..1) of their length. */
export type Frame = { a: number; b: number; k: number; grow: number };

export type ClockOptions = {
  phases: number;
  onFrame: (f: Frame) => void;
  /** The phase on show changed (the map has arrived there, or the visitor chose it). */
  onPhase: (i: number) => void;
  onPlaying: (playing: boolean) => void;
  reduced: boolean;
};

/** Seconds: a phase on show while playing, the morph to the next, an arrow's growth, a step's glide. */
export const HOLD = 3.4;
export const MOVE = 1.8;
export const GROW = 1.5;
export const GLIDE = 0.75;
/** Reduced motion: each phase stays this long while playing. */
export const STEP_HOLD = 4.5;

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export class SceneClock {
  private o: ClockOptions;
  private a = 0;
  private b = 0;
  /** Raw (uneased) progress of the morph and the growth. */
  private k = 1;
  private grow = 1;
  private moveFor = MOVE;
  private hold = 0;
  private playing = false;
  private visible = true;
  private raf = 0;
  private last = 0;
  private gone = false;
  private io: IntersectionObserver | null = null;
  private onVis = () => this.wake();

  constructor(o: ClockOptions) {
    this.o = o;
    document.addEventListener("visibilitychange", this.onVis);
  }

  /** Pause the frames while `el` is off screen. */
  watch(el: Element) {
    this.io?.disconnect();
    this.io = new IntersectionObserver((es) => {
      this.visible = es.some((e) => e.isIntersecting);
      this.wake();
    });
    this.io.observe(el);
  }

  get phase() {
    return this.b;
  }
  get isPlaying() {
    return this.playing;
  }

  setReduced(reduced: boolean) {
    this.o.reduced = reduced;
    if (reduced) {
      // Mid-morph while playing, the phase being reached had not been announced yet: it is now, so none is skipped.
      const unannounced = this.k < 1 && this.moveFor === MOVE;
      this.k = 1;
      this.grow = 1;
      this.a = this.b;
      if (unannounced) this.o.onPhase(this.b);
    }
    this.draw();
    this.wake();
  }

  play() {
    if (this.playing) return;
    // From the last phase, play starts again at the first (announced like any other step).
    if (this.b === this.o.phases - 1 && this.k >= 1) this.go(0);
    this.playing = true;
    this.hold = this.grow >= 1 ? 0 : -1;
    this.o.onPlaying(true);
    this.wake();
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    this.o.onPlaying(false);
    // Whatever was half done finishes as a glide: the map never rests between phases.
    this.wake();
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  /** Show phase `i`: a glide from where the map is (no glide with reduced motion). */
  go(i: number, announce = true) {
    const j = Math.max(0, Math.min(this.o.phases - 1, i));
    if (j === this.b && this.k >= 1) return;
    this.a = this.k >= 0.5 ? this.b : this.a;
    this.b = j;
    this.hold = 0;
    if (this.o.reduced) {
      this.a = j;
      this.k = 1;
      this.grow = 1;
    } else {
      this.k = 0;
      this.grow = 0;
      this.moveFor = GLIDE;
    }
    if (announce) this.o.onPhase(j);
    this.draw();
    this.wake();
  }

  next() {
    this.go(this.b + 1);
  }
  prev() {
    this.go(this.b - 1);
  }

  /** Draw the current frame again (the view or the colours changed). */
  draw() {
    if (this.gone) return;
    this.o.onFrame({ a: this.a, b: this.b, k: ease(Math.min(1, this.k)), grow: ease(Math.min(1, this.grow)) });
  }

  destroy() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    this.io?.disconnect();
    document.removeEventListener("visibilitychange", this.onVis);
  }

  /** Whether the loop has anything to do. */
  private busy() {
    return this.k < 1 || this.grow < 1 || this.playing;
  }

  private wake() {
    if (this.gone) return;
    const running = this.raf !== 0;
    const can = this.visible && document.visibilityState !== "hidden" && this.busy();
    if (can && !running) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    } else if (!can && running) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.gone) return;
    // A long gap (a stalled tab) counts as one frame, so nothing jumps.
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const n = this.o.phases;
    // Only a frame that changes something is drawn: a phase holding still costs nothing.
    let changed = true;
    if (this.k < 1) {
      this.k = Math.min(1, this.k + dt / this.moveFor);
      if (this.k >= 1) {
        this.a = this.b;
        this.hold = 0;
        if (this.moveFor === MOVE) this.o.onPhase(this.b);
      }
    } else if (this.grow < 1) {
      this.grow = Math.min(1, this.grow + dt / GROW);
    } else if (this.playing) {
      this.hold += dt;
      changed = false;
      if (this.hold >= (this.o.reduced ? STEP_HOLD : HOLD - GROW)) {
        changed = true;
        if (this.b >= n - 1) {
          this.playing = false;
          this.o.onPlaying(false);
        } else if (this.o.reduced) {
          this.a = this.b = this.b + 1;
          this.hold = 0;
          this.o.onPhase(this.b);
        } else {
          this.a = this.b;
          this.b += 1;
          this.k = 0;
          this.grow = 0;
          this.moveFor = MOVE;
        }
      }
    }
    // Growth starts as the map arrives; a glide grows the arrows with it.
    if (this.k >= 1 && this.grow < 1 && this.o.reduced) this.grow = 1;
    if (changed) this.draw();
    if (this.busy() && this.visible && document.visibilityState !== "hidden") this.raf = requestAnimationFrame(this.tick);
  };
}
