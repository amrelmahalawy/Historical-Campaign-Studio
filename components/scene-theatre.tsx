"use client";

/*
  An operational, command, naval or air scene on its record's page
  (/battles/[id]; spec §11, plan Tasks 8b and 8c): the server-drawn map
  (scene-map.tsx) as children, a canvas the renderer draws the ground,
  operations, air cover, convoys, raids and HQ moves on, the features
  layer's HQs, bases and ports, the markers (battles, partisan actions,
  civilians; convoys, groups at sea, sinkings; raids and places bombed),
  and the timeline.

  The renderer, its clock and the scene's data load only once the map is on
  screen (import() of the kind's renderer: scene-operational.ts,
  scene-command.ts, scene-naval.ts or scene-air.ts; and the scene's own
  chunk), never with the page: when the map or its timeline
  first comes on screen, or at the first Play. Until then the poster shows
  the first phase, and the steps and scrubber wait (disabled, saying why);
  a Play pressed meanwhile shows as pending and starts once loaded.

  Timeline: Play/Pause, Previous/Next, a scrubber labelled with the phase's
  date; on the timeline "," and "." step and Space plays or pauses. Reduced
  motion shows each phase whole, without the morph. The frames stop while
  the map is off screen or the tab is hidden (scene-clock.ts).
*/
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { warFit, type Box } from "@/lib/landing/fit";
import type { Kind } from "@/lib/war/types";
import { SCENE_INDEX } from "@/lib/war/scenes/index.generated";
import { declutter } from "./declutter";
import { FeatureLayer } from "./feature-layer";
import { ZOOM_HELP, ZoomControls, ZoomHint, useMapZoom } from "./map-zoom";
import type { Frame, SceneClock } from "./scene-clock";
import type { LegendEntry, PhaseView, SceneMarker } from "./scene-map";
import { buttonClass } from "./ui";

type Renderer = { draw: (f: Frame) => void; destroy: () => void };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** A scrubber tick: "Jun ’41". */
const tick = (d: string) => `${MONTHS[Number(d.slice(5, 7)) - 1] ?? ""} ’${d.slice(2, 4)}`.trim();

const MARKER_KIND: Record<SceneMarker["kind"], string> = {
  battle: "battle",
  rail: "partisan action on the railway",
  road: "partisan action on the roads",
  ambush: "partisan ambush",
  refugees: "refugees",
  evacuation: "evacuation",
  siege: "siege",
  bombed: "city bombed",
  convoy: "convoy",
  group: "at sea",
  sinking: "ship sunk",
  raid: "raid",
  target: "place bombed"
};

/** The renderer for a scene's kind, each its own chunk (literal paths, so the bundler splits them). */
const loadRenderer = (kind: Kind) =>
  kind === "command" ? import("./scene-command") : kind === "naval" ? import("./scene-naval") : kind === "air" ? import("./scene-air") : import("./scene-operational");

/** The screen-reader lists under the map, by marker kind. */
const SR_GROUPS: { title: string; kinds: SceneMarker["kind"][] }[] = [
  { title: "Battles", kinds: ["battle"] },
  { title: "Partisan actions", kinds: ["rail", "road", "ambush"] },
  { title: "Civilians", kinds: ["refugees", "evacuation", "siege", "bombed"] },
  { title: "Convoys", kinds: ["convoy"] },
  { title: "At sea", kinds: ["group"] },
  { title: "Ships sunk", kinds: ["sinking"] },
  { title: "Raids", kinds: ["raid"] },
  { title: "Places bombed", kinds: ["target"] }
];

/** The markers' group, named for what a kind of scene shows. */
const MARKERS_LABEL: Partial<Record<Kind, string>> = {
  naval: "Convoys, groups at sea and ships sunk",
  air: "Raids and places bombed"
};

const whatOf = (m: SceneMarker) => m.what ?? MARKER_KIND[m.kind];

export function SceneTheatre({
  stageId,
  sceneId,
  kind,
  box,
  bbox,
  phases,
  legend,
  children
}: {
  stageId: string;
  sceneId: string;
  kind: Kind;
  box: Box;
  bbox: { lon0: number; lon1: number; lat0: number; lat1: number };
  phases: PhaseView[];
  legend: LegendEntry[];
  /** The server-drawn map. */
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef<SceneClock | null>(null);
  const tidyRef = useRef(() => {});
  const wantPlay = useRef(false);
  const startRef = useRef(() => {});
  const controlsRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(0);
  const initial = warFit(1440, 760, box);
  const [phase, setPhaseState] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [live, setLive] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const uid = useId();
  const rangeId = `${uid}-range`;

  const setPhase = useCallback((i: number) => {
    phaseRef.current = i;
    setPhaseState(i);
  }, []);

  // Zoom and pan (map-zoom.tsx): the labels are placed again after each change; the canvas follows the stage's variables.
  const { zoom, zoomBy, onKeyDown, hint } = useMapZoom(ref, {
    base: (el) => warFit(el.clientWidth, el.clientHeight, box),
    apply: () => tidyRef.current(),
    key: box
  });

  useLayoutEffect(() => {
    const el = ref.current;
    const root = rootRef.current;
    if (!el || !root) return;
    let timer = 0;
    const tidy = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => declutter(root, el), 16);
    };
    tidyRef.current = tidy;
    tidy();
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) tidy();
    });
    el.addEventListener("nm-features", tidy);
    return () => {
      gone = true;
      clearTimeout(timer);
      el.removeEventListener("nm-features", tidy);
    };
  }, []);

  // The markers change with the phase: place the labels again.
  useEffect(() => tidyRef.current(), [phase]);

  // The renderer, the clock and the scene load once the map is first on screen.
  useEffect(() => {
    const stage = ref.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let gone = false;
    let renderer: Renderer | null = null;
    let clock: SceneClock | null = null;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => clock?.setReduced(mq.matches);
    let started = false;
    const start = async () => {
      if (started) return;
      started = true;
      io.disconnect();
      const entry = SCENE_INDEX[sceneId];
      if (!entry) return;
      try {
        const [{ default: scene }, engine, { SceneClock }] = await Promise.all([
          entry.load(),
          loadRenderer(kind),
          import("./scene-clock")
        ]);
        if (gone) return;
        let frame: Frame = { a: phaseRef.current, b: phaseRef.current, k: 1, grow: 1 };
        renderer = engine.createRenderer(stage, canvas, scene, () => frame);
        clock = new SceneClock({
          phases: phases.length,
          reduced: mq.matches,
          onFrame: (f) => {
            frame = f;
            renderer?.draw(f);
          },
          onPhase: (i) => setPhase(i),
          onPlaying: (p) => setPlaying(p)
        });
        clockRef.current = clock;
        clock.watch(stage);
        mq.addEventListener("change", onMotion);
        // Pick up where the visitor already is.
        if (phaseRef.current) clock.go(phaseRef.current, false);
        clock.draw();
        stage.dataset.live = "";
        setLive(true);
        setPending(false);
        if (wantPlay.current) clock.play();
        wantPlay.current = false;
      } catch {
        // Offline or a new deploy: the poster and the markers stay, and the timeline says so; the next visit tries again.
        if (gone) return;
        wantPlay.current = false;
        setPending(false);
        setFailed(true);
      }
    };
    startRef.current = () => void start();
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) void start();
    });
    io.observe(stage);
    if (controlsRef.current) io.observe(controlsRef.current);
    return () => {
      gone = true;
      io.disconnect();
      mq.removeEventListener("change", onMotion);
      clock?.destroy();
      renderer?.destroy();
      clockRef.current = null;
    };
  }, [sceneId, kind, phases.length, setPhase]);

  // Before the map has loaded the steps wait (the poster could not follow them); Play is held until it has.
  const go = (i: number) => {
    clockRef.current?.go(Math.max(0, Math.min(phases.length - 1, i)));
  };
  const toggle = () => {
    if (clockRef.current) clockRef.current.toggle();
    else if (!failed) {
      wantPlay.current = !wantPlay.current;
      setPending(wantPlay.current);
      if (wantPlay.current) startRef.current();
    }
  };
  const onTimelineKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ",") {
      e.preventDefault();
      go(phaseRef.current - 1);
    } else if (e.key === ".") {
      e.preventDefault();
      go(phaseRef.current + 1);
    } else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      toggle();
    }
  };

  const ph = phases[phase];

  return (
    <div ref={rootRef} className="record-theatre war-room scene-theatre">
      <div className="war-stage record-stage">
        <div
          id={stageId}
          ref={ref}
          className="map-stage war-scene zoom-stage"
          data-shown
          suppressHydrationWarning
          style={{ "--map-s": initial.s, "--map-tx": initial.tx, "--map-ty": initial.ty } as CSSProperties}
          tabIndex={0}
          aria-label="Map"
          aria-describedby={`${stageId}-help`}
          onKeyDown={onKeyDown}
        >
          <p id={`${stageId}-help`} className="sr-only">
            {ZOOM_HELP} The arrow keys move between the places on the map.
          </p>
          {children}
          <canvas ref={canvasRef} aria-hidden className="scene-canvas pointer-events-none absolute inset-0" />
          <FeatureLayer sceneId={sceneId} projection={{ kind: "campaign", bbox }} items={ph.items} />
          <Markers markers={ph.markers} fallback={ref} label={MARKERS_LABEL[kind] ?? "Battles, partisan actions and civilians"} />
          <ZoomControls zoom={zoom} zoomBy={zoomBy} />
          <ZoomHint show={hint} />
        </div>
      </div>

      <div ref={controlsRef} className="scene-controls" role="group" aria-label="Timeline" onKeyDown={onTimelineKey}>
        <div className="scene-buttons">
          <button type="button" className={buttonClass("signal", "sm")} onClick={toggle} disabled={failed}>
            {playing || pending ? "Pause" : "Play"}
          </button>
          <button type="button" className={buttonClass("quiet", "sm")} onClick={() => go(phase - 1)} disabled={!live || phase === 0}>
            Previous
          </button>
          <button type="button" className={buttonClass("quiet", "sm")} onClick={() => go(phase + 1)} disabled={!live || phase === phases.length - 1}>
            Next
          </button>
          {!live && (
            <span className="scene-status text-xs text-muted" role="status">
              {failed ? "The moving map could not load: reload the page to try again." : pending ? "Loading the moving map; it will play once ready." : "Loading the moving map…"}
            </span>
          )}
        </div>
        <div className="scene-scrub">
          <label htmlFor={rangeId} className="scene-date tabular-nums">
            {ph.label}
          </label>
          <input
            id={rangeId}
            type="range"
            min={0}
            max={phases.length - 1}
            step={1}
            value={phase}
            onChange={(e) => go(Number(e.target.value))}
            disabled={!live}
            aria-valuetext={`${ph.label}: ${ph.title}`}
            className="scene-range"
          />
          <ol className="scene-ticks" aria-hidden>
            {phases.map((p, i) => (
              <li key={p.date} data-on={i === phase ? "" : undefined}>
                {tick(p.date)}
              </li>
            ))}
          </ol>
        </div>
        <div className="scene-readout" aria-live="polite">
          <p className="font-display text-xl leading-tight">{ph.title}</p>
          <p className="mt-1 text-[0.95rem]">{ph.text}</p>
        </div>
        {ph.source && (
          <p className="scene-source text-xs text-muted">
            {kind === "command" ? "Area" : kind === "naval" ? "Air cover" : "Front"}: {ph.source}
          </p>
        )}
        <p className="sr-only">On the timeline, comma and full stop step back and forward and Space plays or pauses.</p>
      </div>

      <ul className="scene-legend" aria-label="Legend">
        {legend.map((l) => (
          <li key={l.name} data-tone={l.tone}>
            <span className="scene-swatch" data-kind={l.kind} aria-hidden />
            {l.name}
          </li>
        ))}
        {kind === "operational" && (
          <li>
            <span className="scene-swatch" data-kind="arrow" aria-hidden />
            Operations of the phase
          </li>
        )}
        {kind === "operational" && (
          <li>
            <span className="scene-swatch" data-kind="battle" aria-hidden />
            Battle (a link where it has a page)
          </li>
        )}
        {kind === "command" && (
          <li>
            <span className="scene-swatch" data-kind="track" aria-hidden />
            The headquarters&rsquo; moves
          </li>
        )}
        {kind === "naval" && (
          <li>
            <span className="scene-swatch" data-kind="sinking" aria-hidden />
            Ship sunk (dated, with its sources)
          </li>
        )}
        {kind === "air" && (
          <li>
            <span className="scene-swatch" data-kind="target" aria-hidden />
            Place bombed (its losses in words, with sources)
          </li>
        )}
      </ul>

      <div className="sr-only">
        <h3>On the map, {ph.label}</h3>
        {ph.moves.length > 0 && (
          <>
            <h4>Operations</h4>
            <ul>
              {ph.moves.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </>
        )}
        {ph.hqs.length > 0 && (
          <>
            <h4>Headquarters</h4>
            <ul>
              {ph.hqs.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </>
        )}
        {SR_GROUPS.map((group) => {
          const list = ph.markers.filter((m) => group.kinds.includes(m.kind));
          if (!list.length) return null;
          return (
            <div key={group.title}>
              <h4>{group.title}</h4>
              <ul>
                {list.map((m) => (
                  <li key={m.id}>
                    {m.name}
                    {m.what ? ` (${m.what})` : ""}, {m.when}
                    {m.text && `. ${m.text}`}
                    {m.source && ` Source: ${m.source}.`}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The phase's battles, partisan actions and civilians: one tab stop, the
 * arrow keys move along them, a tooltip with the source. Kept mounted
 * across phases: a marker on both phases keeps its focus and tooltip; if
 * the focused one goes, focus moves to the map (`fallback`).
 */
function Markers({ markers, fallback, label }: { markers: SceneMarker[]; fallback: RefObject<HTMLDivElement | null>; label: string }) {
  const [current, setCurrent] = useState(markers[0]?.id ?? "");
  const [tip, setTip] = useState<string | null>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const focused = useRef<string | null>(null);
  const uid = useId();
  // The roving tab stop stays on its marker while that marker is on the map, else moves to the first.
  const live = markers.some((m) => m.id === current) ? current : (markers[0]?.id ?? "");
  useLayoutEffect(() => {
    const id = focused.current;
    if (!id || markers.some((m) => m.id === id)) return;
    focused.current = null;
    const a = document.activeElement;
    if (!a || a === document.body) fallback.current?.focus({ preventScroll: true });
  }, [markers, fallback]);
  if (!markers.length) return null;
  const onKey = (e: KeyboardEvent<HTMLElement>, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (e.key === "Escape") setTip(null);
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const next = markers[(i + step + markers.length) % markers.length];
    setCurrent(next.id);
    els.current.get(next.id)?.focus();
  };
  const tipped = markers.find((m) => m.id === tip);

  return (
    <div role="group" aria-label={label} className="scene-markers pointer-events-none absolute inset-0">
      {markers.map((m, i) => {
        const props = {
          ref: (el: HTMLElement | null) => {
            if (el) els.current.set(m.id, el);
            else els.current.delete(m.id);
          },
          tabIndex: m.id === live ? 0 : -1,
          className: "geo scene-marker",
          "data-kind": m.kind,
          "data-tone": m.tone ?? undefined,
          "data-label": m.label ? (m.kind === "battle" ? "4" : "3") : undefined,
          "data-flippable": m.label ? "" : undefined,
          style: { "--gx": m.gx, "--gy": m.gy } as CSSProperties,
          "aria-label": `${m.name}, ${whatOf(m)}, ${m.when}${m.href ? ": open its page" : ""}`,
          "aria-describedby": m.text ? `${uid}-${m.id}` : undefined,
          onFocus: () => {
            focused.current = m.id;
            setCurrent(m.id);
            setTip(m.id);
          },
          onBlur: (e: FocusEvent<HTMLElement>) => {
            // Removed with its phase, a marker may blur on the way out: remember it, so focus can move to the map.
            if (e.currentTarget.isConnected) focused.current = null;
            setTip((t) => (t === m.id ? null : t));
          },
          onPointerEnter: () => setTip(m.id),
          onPointerLeave: () => setTip((t) => (t === m.id ? null : t)),
          onKeyDown: (e: KeyboardEvent<HTMLElement>) => onKey(e, i)
        };
        const inner = (
          <>
            <span className="scene-marker-dot" data-dot aria-hidden />
            {m.label && <span className="scene-marker-name">{m.label}</span>}
          </>
        );
        return m.href ? (
          <a key={m.id} href={m.href} {...props}>
            {inner}
          </a>
        ) : (
          <button key={m.id} type="button" {...props} onClick={() => setTip((t) => (t === m.id ? null : m.id))}>
            {inner}
          </button>
        );
      })}
      {markers.map(
        (m) =>
          m.text && (
            <p key={m.id} id={`${uid}-${m.id}`} hidden>
              {m.text} Source: {m.source}.
            </p>
          )
      )}
      {tipped && (
        <div role="tooltip" className="geo scene-tip map-card" data-side={tipped.side} style={{ "--gx": tipped.gx, "--gy": tipped.gy } as CSSProperties}>
          <p className="font-medium leading-snug">{tipped.name}</p>
          <p className="text-[0.8rem] text-muted">
            {whatOf(tipped)[0].toUpperCase() + whatOf(tipped).slice(1)}, {tipped.when}
          </p>
          {tipped.text && <p className="mt-1.5 text-[0.85rem] leading-snug">{tipped.text}</p>}
          {tipped.source && <p className="mt-1.5 text-[0.75rem] text-muted">Source: {tipped.source}</p>}
          {tipped.href && <p className="mt-1.5 text-[0.75rem] text-sea">Select to open its page</p>}
        </div>
      )}
    </div>
  );
}
