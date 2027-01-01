"use client";

/*
  The year control on /battles. The map and the list are server-rendered;
  this only shows and hides what is already there: every element in the
  scope carrying data-from and data-to (years) stays visible when the chosen
  year falls in its span. Headings whose records are all hidden go too.
*/
import { useEffect, useId, useState } from "react";

export function YearFilter({ scope, min, max, total }: { scope: string; min: number; max: number; total: number }) {
  const [year, setYear] = useState<number | null>(null);
  const [count, setCount] = useState(total);
  const id = useId();

  useEffect(() => {
    const root = document.getElementById(scope);
    if (!root) return;
    for (const el of root.querySelectorAll<SVGElement | HTMLElement>("[data-from]")) {
      const on = year === null || (Number(el.dataset.from) <= year && year <= Number(el.dataset.to));
      el.toggleAttribute("hidden", !on);
    }
    for (const g of root.querySelectorAll<HTMLElement>("[data-group]")) g.toggleAttribute("hidden", !g.querySelector("[data-from]:not([hidden])"));
    setCount(root.querySelectorAll("[data-mark]:not([hidden])").length);
  }, [scope, year]);

  return (
    <div className="wa-filter">
      <label htmlFor={id} className="text-sm font-medium">
        Year
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={year ?? min}
        onChange={(e) => setYear(Number(e.target.value))}
        // From "Whole period" the thumb rests on the first year, where pressing it or an arrow key
        // that can't move it fires no change: treat that first touch as choosing the year shown.
        onPointerDown={(e) => year === null && setYear(Number(e.currentTarget.value))}
        onKeyDown={(e) => year === null && /^(Arrow|Home|End|Page)/.test(e.key) && setYear(Number(e.currentTarget.value))}
        aria-valuetext={year === null ? "The whole period" : String(year)}
        className="wa-range"
      />
      <output htmlFor={id} className="wa-year tabular-nums">
        {year ?? `${min}–${max}`}
      </output>
      <button type="button" className="wa-reset" onClick={() => setYear(null)} disabled={year === null}>
        Whole period
      </button>
      <p role="status" className="wa-count text-sm text-muted">
        {year === null ? `${count} wars, theatres and campaigns` : `${count} under way in ${year}`}
      </p>
    </div>
  );
}
