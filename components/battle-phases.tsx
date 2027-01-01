"use client";

import { createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { buttonClass, cx } from "./ui";

/** The phase on show, for the map's features layer (review-stage.tsx). */
export const PhaseContext = createContext(0);

/**
 * The battle in phases beside its situation map. Choosing a phase draws that
 * phase's moves on the map; earlier phases stay on it, faded.
 */
export function BattlePhases({ phases, children }: { phases: { date: string; title: string; text: string }[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const map = useRef<HTMLDivElement>(null);

  useEffect(() => {
    map.current?.querySelectorAll<SVGGElement>("[data-phase]").forEach((g) => {
      const i = Number(g.dataset.phase);
      g.dataset.state = i === active ? "now" : i < active ? "past" : "next";
    });
  }, [active]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div ref={map}>
        <PhaseContext value={active}>{children}</PhaseContext>
      </div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-muted" aria-live="polite">
            Phase {active + 1} of {phases.length}
          </p>
          <div className="flex gap-1.5">
            <button type="button" className={buttonClass("quiet", "sm")} disabled={active === 0} onClick={() => setActive((a) => a - 1)}>
              Previous
            </button>
            <button type="button" className={buttonClass("quiet", "sm")} disabled={active === phases.length - 1} onClick={() => setActive((a) => a + 1)}>
              Next
            </button>
          </div>
        </div>
        <ol className="mt-3 border-l border-line">
          {phases.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                aria-current={i === active ? "step" : undefined}
                onClick={() => setActive(i)}
                className={cx("-ml-px block w-full border-l-2 py-3 pl-4 text-left transition-colors", i === active ? "border-signal" : "border-transparent hover:border-line")}
              >
                <span className="block text-sm text-muted">{p.date}</span>
                <span className={cx("block font-display text-xl leading-tight", i === active ? "text-ink" : "text-ink/70")}>{p.title}</span>
                <span className={cx("mt-1 block text-[0.95rem]", i === active ? "text-ink" : "sr-only")}>{p.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
