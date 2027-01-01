"use client";

/*
  The War room: the landing page's live battle, edge to edge, with its
  headline, controls and combat log. It shuffles through the catalogue
  records that have a battle scene (lib/war): each plays for DWELL_SECONDS
  of live time, then another (never the same one twice running) crossfades
  in.

  The first scene's map comes from the server (the `poster`), so the page
  paints a finished map before any of this runs. The battle engine, the maps
  and the scene data for the scenes that follow load later, on demand
  (war-room-live.tsx, war-room-map.tsx, lib/war/load.ts).
*/
import dynamic from "next/dynamic";
import Link from "next/link";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import type { Fit } from "@/lib/campaigns";
import { applyFit, warFit, warSceneId } from "@/lib/landing/fit";
import { headline } from "@/lib/landing/headline";
import type { SceneMeta, WarFaction } from "@/lib/landing/scene-meta";
import { nextCampaign } from "@/lib/landing/shuffle";
import { CombatLog, type LogReport, type LogSide } from "./combat-log";
import { declutter } from "./declutter";
import type { Report } from "./theatre";
import { buttonClass } from "./ui";

const WarRoomLive = dynamic(() => import("./war-room-live"), { ssr: false, loading: () => null });
const WarRoomMap = dynamic(() => import("./war-room-map"), { ssr: false, loading: () => null });

/**
 * Seconds of live battle before the War room moves to another campaign. The
 * engine never ends a battle (losses are replaced), and by about a minute and
 * a half most objectives have changed hands at least once.
 */
const DWELL_SECONDS = 90;
/** The incoming campaign's fade-in; matches the transition on .war-scene in globals.css. */
const FADE_MS = 1200;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The visitor has asked their browser to save data (Chrome on Android, mostly). */
const saveData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

export type { SceneMeta, WarFaction } from "@/lib/landing/scene-meta";

/**
 * One campaign's map: fitted to the stage, its labels kept clear of the
 * headline and the log, with the battle running on it once `run` is set.
 */
// Memoised: a battle report re-renders the War room (log, headline), not its maps; their canvas and labels
// are redone only when the view or the features change.
const Scene = memo(function Scene({
  sceneKey,
  meta,
  rootRef,
  poster,
  active,
  run,
  paused,
  onReport,
  onStart,
  onReady
}: {
  sceneKey: number;
  meta: SceneMeta;
  rootRef: RefObject<HTMLDivElement | null>;
  /** The server-drawn map, for the first scene. */
  poster?: ReactNode;
  /** The scene the visitor sees and can use; the other one (during a switch) is inert. */
  active: boolean;
  run: boolean;
  paused: boolean;
  onReport: (key: number, r: Report) => void;
  onStart: (key: number, sides: LogSide[]) => void;
  onReady: (key: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const initial = useMemo(() => warFit(1440, 760, meta.box), [meta.box]);
  const fitRef = useRef<Fit>(initial);
  const [ready, setReady] = useState(Boolean(poster));
  const tidy = useRef(() => {});

  // Keep the map fitted (for the server's map, the inline script did the first fit before paint).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    // The War room's own ref is attached after this (child) effect on the first mount, so it is read when the timer fires.
    tidy.current = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const root = rootRef.current;
        if (root) declutter(root, el);
      }, 16);
    };
    const apply = () => {
      const f = warFit(el.clientWidth, el.clientHeight, meta.box);
      fitRef.current = f;
      applyFit(el, f);
      tidy.current();
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    // Web fonts change label widths once they arrive (unless the scene has gone by then).
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) tidy.current();
    });
    // The features layer moved, fanned out or hid its buttons.
    const changed = () => tidy.current();
    el.addEventListener("nm-features", changed);
    // The live headline and the combat log change with the battle, and the labels keep clear of their new lines:
    // placed again only when those lines actually moved or changed size, not on every report.
    const room = el.closest(".war-room");
    const lines = () => {
      const out: string[] = [];
      for (const part of room?.querySelectorAll<HTMLElement>(".war-copy h1, .war-copy p, .war-log") ?? []) {
        const r = document.createRange();
        r.selectNodeContents(part);
        for (const b of part.classList.contains("war-log") ? [part.getBoundingClientRect()] : r.getClientRects())
          out.push(`${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
      }
      return out.join(";");
    };
    let seen = lines();
    const mo = new MutationObserver(() => {
      const now = lines();
      if (now === seen) return;
      seen = now;
      tidy.current();
    });
    for (const part of room?.querySelectorAll(".war-copy, .war-log") ?? []) mo.observe(part, { childList: true, characterData: true, subtree: true, attributes: true });
    return () => {
      gone = true;
      clearTimeout(timer);
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("nm-features", changed);
    };
  }, [meta.box, rootRef]);

  useEffect(() => {
    if (ready) onReady(sceneKey);
  }, [ready, onReady, sceneKey]);

  const mapReady = useCallback(() => {
    setReady(true);
    tidy.current();
  }, []);
  const getFit = useCallback(() => fitRef.current, []);
  const report = useCallback((r: Report) => onReport(sceneKey, r), [onReport, sceneKey]);
  const start = useCallback((s: LogSide[]) => onStart(sceneKey, s), [onStart, sceneKey]);

  return (
    <div
      id={warSceneId(sceneKey)}
      ref={ref}
      className="map-stage war-scene"
      data-terrain={meta.terrain}
      data-shown={ready ? "" : undefined}
      inert={!active}
      suppressHydrationWarning
      style={{ "--map-s": initial.s, "--map-tx": initial.tx, "--map-ty": initial.ty } as CSSProperties}
    >
      {poster ?? <WarRoomMap id={meta.id} onReady={mapReady} />}
      {meta.weather && <div aria-hidden className="map-weather pointer-events-none absolute inset-0 z-[1]" data-weather={meta.weather} />}
      <div className="pointer-events-none absolute inset-0 z-[2] hidden lg:block">
        {meta.pins.map((p) => (
          <div key={p.id} className="faction-pin geo -translate-x-[9px] -translate-y-1/2" style={{ "--gx": p.gx, "--gy": p.gy } as CSSProperties}>
            <Link
              data-obstacle
              href={`/factions/${p.slug}`}
              className="pointer-events-auto flex items-center gap-2 whitespace-nowrap rounded-[3px] focus-visible:outline-offset-4"
            >
              <span
                data-target
                data-name={p.name}
                data-color={p.color}
                className="size-3.5 shrink-0 rounded-full ring-[3px] ring-black/40"
                style={{ background: p.color }}
              />
              <span className="rounded-[3px] border border-line bg-raised/95 px-2 py-0.5 text-sm font-semibold">{p.name}</span>
            </Link>
          </div>
        ))}
      </div>
      {run && <WarRoomLive sceneId={meta.id} stageRef={ref} getFit={getFit} paused={paused} onReport={report} onStart={start} />}
    </div>
  );
});

export type WarRoomProps = {
  /** Record ids of every scene the War room may show (tactical scenes). */
  candidates: string[];
  /** The scene it opens on (picked at random by the page), drawn by the server as `poster`. */
  start: SceneMeta;
  poster: ReactNode;
  /** The site's factions, pinned on each map. */
  factions: WarFaction[];
  siteName: string;
  /** Secondary links beside the buttons ("All battles"), rendered on the server. */
  links: ReactNode;
};

type SceneSlot = { key: number; meta: SceneMeta };

export function WarRoom({ candidates, start: first, poster, factions, siteName, links }: WarRoomProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nextReport = useRef(1);
  const nextKey = useRef(1);
  const [scenes, setScenes] = useState<SceneSlot[]>([{ key: 0, meta: first }]);
  const [readyKey, setReadyKey] = useState(0);
  const [reports, setReports] = useState<LogReport[]>([]);
  const [sides, setSides] = useState<LogSide[]>([]);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  // Screen readers hear the log only once the visitor has started the battle themselves.
  const [announce, setAnnounce] = useState(false);
  const [full, setFull] = useState(false);
  // The scene whose battle feeds the log. It moves to the incoming scene the
  // moment that scene's map is ready, before any state update, so a report
  // the outgoing battle sends in between can't land in the new log.
  const logKey = useRef(0);

  const target = scenes[scenes.length - 1];
  const targetReady = readyKey === target.key;
  // Until the incoming map is ready, the tag, headline and link describe the map still on screen.
  const shownSlot = targetReady ? target : (scenes[scenes.length - 2] ?? target);
  const meta = shownSlot.meta;
  const live = started && !paused;

  // Start the battle once the page is idle, at every width, unless the visitor
  // prefers less motion or saves data. The engine itself rests while the map is
  // off screen or the tab is hidden.
  useEffect(() => {
    if (reducedMotion() || saveData()) {
      setPaused(true);
      return;
    }
    const start = () => setStarted(true);
    // Safari has no requestIdleCallback: a short timer does the same job there.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 600);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // The shuffle. The dwell clock only runs while the battle is live, the tab is
  // visible and the map is not expanded to full screen; never under reduced motion.
  const clock = useRef({ live, full, switching: scenes.length > 1, current: target.meta.id });
  useEffect(() => {
    clock.current = { live, full, switching: scenes.length > 1, current: target.meta.id };
  });
  useEffect(() => {
    if (reducedMotion() || candidates.length < 2) return;
    let hidden = document.hidden;
    let elapsed = 0;
    let loading = false;
    let gone = false;
    const onVisibility = () => {
      hidden = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    const tick = setInterval(() => {
      const c = clock.current;
      if (hidden || !c.live || c.full || c.switching || loading) return;
      if (++elapsed < DWELL_SECONDS) return;
      elapsed = 0;
      const id = nextCampaign(c.current, candidates, Math.random);
      // Fetch the next map's code and scene data first. If they can't load
      // (offline, a new deploy), stay on this scene and try again after another dwell.
      loading = true;
      import("./war-room-map")
        .then((m) => m.prepareScene(id, factions))
        .then(
          (meta) => {
            loading = false;
            if (gone) return;
            const key = nextKey.current++;
            setScenes((s) => [...s, { key, meta }]);
          },
          () => {
            loading = false;
          }
        );
    }, 1000);
    return () => {
      gone = true;
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [candidates, factions]);

  // Once the incoming map is up, let it fade in over the outgoing one, then drop the outgoing campaign (its battle stops).
  useEffect(() => {
    if (!targetReady || scenes.length < 2) return;
    const t = setTimeout(() => setScenes((s) => s.slice(-1)), FADE_MS + 100);
    return () => clearTimeout(t);
  }, [targetReady, scenes.length]);

  const onReport = useCallback((key: number, r: Report) => {
    if (key !== logKey.current) return; // the outgoing battle's last words don't reach the log
    setReports((rs) =>
      // The same line twice running (an event that fires twice in a minute) says nothing new.
      rs.length > 0 && rs[rs.length - 1].text === r.text ? rs : [...rs, { ...r, id: nextReport.current++ }].slice(-30)
    );
  }, []);
  const onStart = useCallback((key: number, s: LogSide[]) => key === logKey.current && setSides(s), []);
  // The incoming map is up: from now on the log, tag and headline belong to it.
  const onReady = useCallback((key: number) => {
    if (key > logKey.current) {
      logKey.current = key;
      setReports([]);
      setSides([]);
    }
    setReadyKey((k) => Math.max(k, key));
  }, []);

  // The visitor starts or resumes the battle (Start, Resume, Watch the battle).
  const play = () => {
    setStarted(true);
    setPaused(false);
    setAnnounce(true);
  };

  const watch = async () => {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    play();
    if (root.requestFullscreen) {
      try {
        await root.requestFullscreen({ navigationUI: "hide" });
        return;
      } catch {
        // Not allowed here (iPhone Safari, embedded frames): fall back to bringing the map into view.
      }
    }
    root.querySelector(".war-stage")?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  };

  const opening: LogReport = { id: 0, time: meta.clock, text: meta.opening, side: null };

  return (
    <div ref={rootRef} className="war-room" data-theme="dark" data-paused={paused ? "" : undefined} data-full={full ? "" : undefined}>
      <div className="war-stage">
        {scenes.map((s) => {
          const m = s.meta;
          const isTarget = s.key === target.key;
          return (
            <Scene
              key={s.key}
              sceneKey={s.key}
              meta={m}
              rootRef={rootRef}
              poster={s.key === 0 ? poster : undefined}
              // The outgoing map stays fully up underneath while the incoming one fades in over it.
              active={isTarget ? targetReady : !targetReady}
              // The incoming battle starts with its map, not before.
              run={started && (isTarget ? targetReady : true)}
              paused={paused}
              onReport={onReport}
              onStart={onStart}
              onReady={onReady}
            />
          );
        })}
      </div>

      <div className="war-copy" data-obstacle>
        <p className="war-tag">
          <span className="war-tag-dot" aria-hidden />
          <span>
            {live ? "Live" : "Paused"} · {meta.name} {meta.year}
          </span>
          <Link href={meta.battleHref} className="war-explore">
            Explore this battle
          </Link>
        </p>
        <h1 className="war-headline">
          <span className="sr-only">{siteName}: </span>
          {headline(reports, meta)}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button type="button" className={buttonClass("signal", "lg")} onClick={watch}>
            {full ? "Leave full screen" : "Watch the battle"}
          </button>
          <button
            type="button"
            className={buttonClass("quiet", "lg")}
            onClick={live ? () => setPaused(true) : play}
            aria-label={live ? "Pause the battle" : started ? "Resume the battle" : "Start the battle"}
          >
            {live ? "Pause" : started ? "Resume" : "Start"}
          </button>
          {links}
        </div>
      </div>

      <CombatLog reports={reports} sides={sides} opening={opening} announce={announce && live} className="war-log" />
    </div>
  );
}
