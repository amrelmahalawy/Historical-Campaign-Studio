"use client";

/*
  The moving part of the War room: starts the battle engine (theatre.ts) on
  the map the page already drew, and identifies whatever the pointer is
  over. Loaded with next/dynamic after the page is up (components/war-room.tsx),
  so none of this code stands between a visitor and the first paint.
*/
import { useEffect, useRef, useState, type RefObject } from "react";
import { formatLonLat, projector, type Campaign, type Fit } from "@/lib/campaigns";
import { loadTactical } from "@/lib/war/load";
import type { LogSide } from "./combat-log";
import { startTheatre, type PickInfo, type Report } from "./theatre";

const finePointer = () => window.matchMedia("(pointer: fine)").matches;

type Hover = { x: number; y: number; info: PickInfo | null; where: string };

export default function WarRoomLive({
  sceneId,
  stageRef,
  getFit,
  paused,
  onReport,
  onStart
}: {
  /** The catalogue record whose tactical scene to play. */
  sceneId: string;
  stageRef: RefObject<HTMLDivElement | null>;
  getFit: () => Fit;
  paused: boolean;
  onReport: (r: Report) => void;
  onStart: (sides: LogSide[]) => void;
}) {
  const groundRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const airRef = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof startTheatre> | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  // Latest callbacks, so the engine (started once) always reports to the current ones.
  const calls = useRef({ onReport, onStart, getFit });
  useEffect(() => {
    calls.current = { onReport, onStart, getFit };
  });

  // The scene's data is its own chunk: fetch it (usually already cached by the map).
  useEffect(() => {
    let on = true;
    loadTactical(sceneId).then(
      (c) => on && setCampaign(c),
      () => {}
    );
    return () => {
      on = false;
    };
  }, [sceneId]);

  // Start the battle once, on the map already on the page; stop it when the War room goes.
  useEffect(() => {
    const stage = stageRef.current;
    if (!campaign || !stage || !groundRef.current || !airRef.current || !fxRef.current) return;
    const e = startTheatre({
      campaign,
      stage,
      ground: groundRef.current,
      air: airRef.current,
      fx: fxRef.current,
      getFit: () => calls.current.getFit(),
      onReport: (r) => calls.current.onReport(r),
      onScore: () => {}
    });
    engine.current = e;
    calls.current.onStart(e.sides);
    return () => {
      e.stop();
      engine.current = null;
    };
  }, [campaign, stageRef]);

  useEffect(() => {
    engine.current?.setPaused(paused);
  }, [paused]);

  // Hover: identify whatever is under the pointer, or read off the map coordinates.
  useEffect(() => {
    const stage = stageRef.current;
    if (!campaign || !stage || !finePointer()) return;
    const proj = projector(campaign);
    // Iwo Jima is small enough to read off in finer coordinates.
    const fine = campaign.id === "iwojima";
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect();
        const p = { x: e.clientX - r.left, y: e.clientY - r.top };
        const f = calls.current.getFit();
        const where = formatLonLat(proj.unproject((p.x - f.tx) / f.s, (p.y - f.ty) / f.s), fine);
        const overUi = (e.target as HTMLElement).closest("a, button, [data-obstacle]");
        setHover(overUi ? null : { ...p, info: engine.current?.pick(p) ?? null, where });
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      engine.current?.pick({ x: -999, y: -999 });
      setHover(null);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [campaign, stageRef]);

  const width = stageRef.current?.clientWidth ?? 0;
  const flip = hover && hover.x > width - 300;

  return (
    <>
      <div ref={groundRef} aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" />
      <div ref={fxRef} aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" />
      <div ref={airRef} aria-hidden className="pointer-events-none absolute inset-0 z-[3] overflow-hidden" />
      {hover && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          {hover.info ? (
            <div
              className="map-card absolute w-64 rounded-[3px] border border-line bg-raised/95 px-3.5 py-2.5 shadow-[0_14px_34px_-16px_rgb(0_0_0/0.7)]"
              style={{ left: flip ? hover.x - 272 : hover.x + 18, top: Math.max(8, hover.y - 20) }}
            >
              <div className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: hover.info.color }} />
                <span className="font-display text-lg leading-tight">{hover.info.title}</span>
              </div>
              <p className="text-[0.8rem] text-muted">{hover.info.subtitle}</p>
              {hover.info.strength !== undefined && (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${Math.round(hover.info.strength * 100)}%`,
                      background: hover.info.strength > 0.5 ? "var(--ok)" : hover.info.strength > 0.25 ? "var(--signal)" : "var(--alert)"
                    }}
                  />
                </div>
              )}
              <p className="mt-1.5 text-[0.8rem]">{hover.info.status}</p>
              {hover.info.side && <p className="text-[0.75rem] text-muted">{hover.info.side}</p>}
            </div>
          ) : (
            <span className="absolute rounded-[3px] bg-black/75 px-1.5 py-0.5 text-[0.7rem] tabular-nums text-white" style={{ left: hover.x + 14, top: hover.y + 14 }}>
              {hover.where}
            </span>
          )}
        </div>
      )}
    </>
  );
}
