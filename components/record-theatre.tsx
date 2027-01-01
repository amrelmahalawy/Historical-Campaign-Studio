"use client";

/*
  A record's battle scene on its own page (/battles/[id]). The map is drawn
  on the server and passed in as children; the battle engine and the scene
  data load only when the visitor presses Play (war-room-live.tsx, through
  next/dynamic). Nothing moves on its own.

  The map zooms and pans (map-zoom.tsx). A zoom or pan is just another fit:
  the same CSS variables the server's map, the features layer and the
  battle engine already follow, so everything stays in step and is drawn
  again only when it changes.
*/
import dynamic from "next/dynamic";
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { warFit, type Box } from "@/lib/landing/fit";
import { CombatLog, type LogReport, type LogSide } from "./combat-log";
import { declutter } from "./declutter";
import { ZOOM_HELP, ZoomControls, ZoomHint, useMapZoom } from "./map-zoom";
import type { Report } from "./theatre";
import { buttonClass } from "./ui";

const WarRoomLive = dynamic(() => import("./war-room-live"), { ssr: false, loading: () => null });

export function RecordTheatre({
  stageId,
  sceneId,
  box,
  terrain,
  weather,
  sides,
  clock,
  opening,
  children
}: {
  stageId: string;
  sceneId: string;
  box: Box;
  terrain: string;
  weather?: string;
  /** The scene's two sides, as the engine names and colours them. */
  sides: LogSide[];
  clock: string;
  opening: string;
  /** The server-drawn map. */
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const initial = warFit(1440, 760, box);
  const tidyRef = useRef(() => {});
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reports, setReports] = useState<LogReport[]>([]);
  const [logSides, setLogSides] = useState<LogSide[]>(sides);
  const nextReport = useRef(1);

  // Zoom and pan (map-zoom.tsx): the labels are placed again after each change.
  const { zoom, zoomBy, onKeyDown, hint, getFit } = useMapZoom(ref, {
    base: (el) => warFit(el.clientWidth, el.clientHeight, box),
    apply: () => tidyRef.current(),
    key: box
  });

  useLayoutEffect(() => {
    const el = ref.current;
    const root = rootRef.current;
    if (!el || !root) return;
    let timer = 0;
    // Labels are placed again after every fit, zoom or pan, so none overlap at this size.
    const tidy = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => declutter(root, el), 16);
    };
    tidyRef.current = tidy;
    tidy();
    // Web fonts change label widths once they arrive.
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) tidy();
    });
    // The features layer moved, fanned out or hid its buttons.
    el.addEventListener("nm-features", tidy);
    return () => {
      gone = true;
      clearTimeout(timer);
      el.removeEventListener("nm-features", tidy);
    };
  }, []);

  const onReport = useCallback((r: Report) => {
    setReports((rs) => (rs.length > 0 && rs[rs.length - 1].text === r.text ? rs : [...rs, { ...r, id: nextReport.current++ }].slice(-30)));
  }, []);
  const onStart = useCallback((s: LogSide[]) => setLogSides(s), []);
  const live = started && !paused;

  return (
    <div ref={rootRef} className="record-theatre war-room" data-paused={paused ? "" : undefined}>
      <div className="war-stage record-stage">
        <div
          id={stageId}
          ref={ref}
          className="map-stage war-scene zoom-stage"
          data-shown
          data-terrain={terrain}
          suppressHydrationWarning
          style={{ "--map-s": initial.s, "--map-tx": initial.tx, "--map-ty": initial.ty } as CSSProperties}
          tabIndex={0}
          aria-label="Battle map"
          aria-describedby={`${stageId}-help`}
          onKeyDown={onKeyDown}
        >
          <p id={`${stageId}-help`} className="sr-only">
            {ZOOM_HELP} The arrow keys move between the historical places.
          </p>
          {children}
          <ZoomControls zoom={zoom} zoomBy={zoomBy} />
          <ZoomHint show={hint} />
          {weather && <div aria-hidden className="map-weather pointer-events-none absolute inset-0 z-[1]" data-weather={weather} />}
          {/* The engine takes its two sides' names and colours from these. */}
          {sides.map((s) => (
            <span key={s.id} hidden data-target data-name={s.name} data-color={s.color} />
          ))}
          {started && <WarRoomLive sceneId={sceneId} stageRef={ref} getFit={getFit} paused={paused} onReport={onReport} onStart={onStart} />}
        </div>
      </div>
      <div className="record-controls">
        <button
          type="button"
          className={buttonClass("signal", "lg")}
          onClick={() => {
            setStarted(true);
            setPaused(live);
          }}
        >
          {live ? "Pause" : started ? "Resume" : "Play the battle"}
        </button>
        <ul className="record-sides" aria-label="Sides">
          {sides.map((s) => (
            <li key={s.id} className="flex items-center gap-2 text-sm">
              <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.name}
            </li>
          ))}
        </ul>
      </div>
      {started && (
        <CombatLog reports={reports} sides={logSides} opening={{ id: 0, time: clock, text: opening, side: null }} announce={live} className="record-log" />
      )}
    </div>
  );
}
