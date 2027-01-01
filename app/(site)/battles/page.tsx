import type { Metadata } from "next";
import Link from "next/link";
import { YearFilter } from "@/components/war-atlas";
import { BATTLES } from "@/lib/battles";
import { WAR_LAND, WORLD, warMarks } from "@/lib/geo";
import { CATALOGUE, HEADINGS, KIND_LABEL, SECTION_NAME, headingLabel, recordForReview, recordsUnder } from "@/lib/war/catalogue";
import { formatSpan, yearOf } from "@/lib/war/dates";
import { toneOf } from "@/lib/war/forces";
import { hasScene } from "@/lib/war/load";
import type { RecordMeta, Section } from "@/lib/war/types";

export const metadata: Metadata = {
  title: "Battles",
  description: "The Second World War and the wars around it, 1931–1950: every theatre, front and campaign, where and when it was fought, and who fought it."
};

const FIRST = 1931;
const LAST = 1950;
const SECTIONS: Section[] = ["prewar", "war", "contemporary"];

/** Year span as the filter reads it; the Chinese Civil War's 1927 start counts from the map's first year. */
const span = (r: RecordMeta) => ({ "data-from": Math.max(FIRST, yearOf(r.start)), "data-to": Math.min(LAST, yearOf(r.end)) });

function Row({ r }: { r: RecordMeta }) {
  const animated = hasScene(r.id);
  const parties = r.forces.filter((f) => f.bloc !== "civilians");
  return (
    <li {...span(r)}>
      <Link href={`/battles/${r.id}`} className="wa-row group">
        <span className="wa-when tabular-nums">{yearOf(r.start) === yearOf(r.end) ? yearOf(r.start) : `${yearOf(r.start)}–${String(yearOf(r.end)).slice(2)}`}</span>
        <span className="min-w-0">
          <span className="block font-medium group-hover:text-sea">{r.name}</span>
          <span className="block text-sm text-muted">
            {formatSpan(r.start, r.end)} · {KIND_LABEL[r.kind]}
          </span>
          <span className="wa-forces">
            {parties.map((f) => (
              <span key={f.id} data-tone={toneOf(f)}>
                <span className="tone-dot" aria-hidden />
                {f.name}
              </span>
            ))}
          </span>
        </span>
        {animated && (
          <span className="wa-animated">
            <span className="wa-animated-dot" aria-hidden />
            Animated
          </span>
        )}
      </Link>
    </li>
  );
}

export default function BattlesPage() {
  const marks = warMarks(CATALOGUE);
  const byId = new Map(CATALOGUE.map((r) => [r.id, r]));
  const animated = CATALOGUE.filter((r) => hasScene(r.id)).length;
  const reviews = [...BATTLES].sort((a, b) => a.year - b.year);

  return (
    <div className="bg-paper text-ink" data-theme="dark">
      <div id="war-atlas" className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <h1 className="text-5xl sm:text-6xl">The war on one map</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">
          {CATALOGUE.length} wars, theatres and campaigns from the invasion of Manchuria in 1931 to the end of the Chinese Civil War, as Wikipedia&apos;s list of the
          war&apos;s theatres and campaigns arranges them. {animated} of them can be watched as a battle so far; the rest show their dates, forces and sources until
          their animation is ready.
        </p>

        <div className="mt-8">
          <YearFilter scope="war-atlas" min={FIRST} max={LAST} total={CATALOGUE.length} />
          <figure className="wa-map mt-4">
            <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} className="block h-auto w-full" aria-hidden>
              {/* The globe, graticule and land come from one cached file; the page carries only the marks. */}
              <use href={`${WAR_LAND.href}#${WAR_LAND.sphere}`} className="atlas-sphere" />
              <use href={`${WAR_LAND.href}#${WAR_LAND.graticule}`} className="atlas-grid" />
              <use href={`${WAR_LAND.href}#${WAR_LAND.land}`} className="wa-land" />
              {marks.map((m) => {
                const r = byId.get(m.id)!;
                const flip = m.x > WORLD.w - 220;
                return (
                  <a key={m.id} href={`/battles/${m.id}`} tabIndex={-1} className="wa-mark" data-mark data-scene={hasScene(m.id) ? "" : undefined} {...span(r)}>
                    <circle cx={m.x} cy={m.y} r={hasScene(m.id) ? 5 : 3.6} />
                    <text x={flip ? m.x - 9 : m.x + 9} y={m.y + 4} textAnchor={flip ? "end" : "start"} className="wa-label">
                      {r.name}
                    </text>
                  </a>
                );
              })}
            </svg>
            <figcaption className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-4 py-2 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span className="wa-key" data-scene aria-hidden /> Animated
              </span>
              <span className="flex items-center gap-2">
                <span className="wa-key" aria-hidden /> Animation coming
              </span>
              <span>Point at a mark for its name; the list below has every one.</span>
            </figcaption>
          </figure>
        </div>

        {SECTIONS.map((s) => (
          <section key={s} data-group aria-labelledby={`section-${s}`} className="mt-16">
            <h2 id={`section-${s}`} className="text-4xl">
              {SECTION_NAME[s]}
            </h2>
            {HEADINGS.filter((h) => h[0] === s).map((h) => {
              const { name, group } = headingLabel(h);
              const key = h.join("-").replace(/[^A-Za-z]+/g, "-").toLowerCase();
              return (
                <section key={key} data-group aria-labelledby={key} className="wa-heading">
                  {/* Contemporary wars have one heading, the section's own. */}
                  <div className={s === "contemporary" ? "sr-only" : undefined}>
                    {group && <p className="text-sm text-muted">{group}</p>}
                    <h3 id={key} className="font-display text-2xl leading-tight">
                      {name}
                    </h3>
                  </div>
                  <ol className="wa-list">
                    {recordsUnder(h).map((r) => (
                      <Row key={r.id} r={r} />
                    ))}
                  </ol>
                </section>
              );
            })}
          </section>
        ))}

        <section aria-labelledby="reviews" className="mt-16 border-t border-line pt-10">
          <h2 id="reviews" className="text-3xl">
            Battle reviews
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            {reviews.length} battles told in depth, with commanders, strength, losses and a situation map, each one part of a campaign above.
          </p>
          <ul className="wa-reviews mt-5">
            {reviews.map((b) => {
              const owner = recordForReview(b.id);
              return (
                <li key={b.id}>
                  <Link href={`/battles/${b.id}`} className="font-medium hover:text-sea">
                    {b.name}
                  </Link>
                  <span className="text-sm text-muted">
                    {" "}
                    {b.year}
                    {owner && `, ${owner.name}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
