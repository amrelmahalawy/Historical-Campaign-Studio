"use client";

/*
  A battle review's situation map (battle-review.tsx) as a stage: the
  server's SVG, the campaign scene's HQs for the phase on show (the same
  features layer as the battle maps, with its tooltips and inset), and the
  same zoom and pan (map-zoom.tsx).

  The SVG is scaled with a CSS transform. Its names, place dots, ticks and
  stroke widths are divided by the zoom (--k, globals.css) about their own
  anchor, so they keep their size on screen while the map grows.
*/
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import type { MapItem, MapProjection } from "@/lib/war/map-items";
import { PhaseContext } from "./battle-phases";
import { declutter } from "./declutter";
import { FeatureLayer } from "./feature-layer";
import { ZOOM_HELP, ZoomControls, ZoomHint, useMapZoom } from "./map-zoom";

export function ReviewStage({
  id,
  sceneId,
  projection,
  phases,
  width,
  terrain,
  children
}: {
  id: string;
  /** The campaign scene whose chunk holds the features' details. */
  sceneId: string | null;
  projection: MapProjection;
  /** The HQs on the map for each phase, in map units. */
  phases: MapItem[][];
  /** The SVG's width in map units (its viewBox). */
  width: number;
  terrain: string;
  /** The server-drawn SVG. */
  children: ReactNode;
}) {
  const active = useContext(PhaseContext);
  const ref = useRef<HTMLDivElement>(null);
  const tidyRef = useRef(() => {});

  const apply = useCallback((el: HTMLElement, _f: unknown, z: { k: number; ox: number; oy: number }) => {
    const svg = el.querySelector<SVGSVGElement>(":scope > svg");
    if (svg) svg.style.transform = z.k > 1 + 1e-3 ? `translate(${z.ox.toFixed(1)}px, ${z.oy.toFixed(1)}px) scale(${z.k.toFixed(4)})` : "";
    el.style.setProperty("--k", z.k.toFixed(4));
    tidyRef.current();
  }, []);
  const { zoom, zoomBy, onKeyDown, hint } = useMapZoom(ref, {
    base: (el) => ({ s: el.clientWidth / width, tx: 0, ty: 0 }),
    apply,
    key: width
  });

  // Labels are placed again after every fit, zoom, pan or phase.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const tidy = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => declutter(el, el), 16);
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
  useEffect(() => tidyRef.current(), [active]);

  return (
    <div
      ref={ref}
      className="map-stage review-stage zoom-stage"
      data-terrain={terrain}
      tabIndex={0}
      aria-label="Situation map"
      aria-describedby={`${id}-help`}
      onKeyDown={onKeyDown}
    >
      <p id={`${id}-help`} className="sr-only">
        {ZOOM_HELP} The arrow keys move between the headquarters on the map.
      </p>
      {children}
      {sceneId && <FeatureLayer sceneId={sceneId} projection={projection} items={phases[active] ?? []} />}
      <ZoomControls zoom={zoom} zoomBy={zoomBy} />
      <ZoomHint show={hint} />
    </div>
  );
}
