/*
  A battle review (lib/battles.ts) as /battles/[id] shows it. Each review
  belongs to a catalogue record (lib/war/catalogue.ts) and links to it.
*/
import Link from "next/link";
import { BattlePhases } from "@/components/battle-phases";
import { BATTLES, RESULT_LABEL, type Battle, type Force } from "@/lib/battles";
import { CAMPAIGN_RECORD } from "@/lib/campaigns";
import { REGION, regionMap } from "@/lib/geo";
import { recordForReview } from "@/lib/war/catalogue";
import { toneOf } from "@/lib/war/forces";
import { hasScene, loadTactical } from "@/lib/war/load";
import type { MapItem } from "@/lib/war/map-items";
import { ReviewStage } from "./review-stage";

const SIDE = ["Allies", "Axis"] as const;

function ForceColumn({ force, side }: { force: Force; side: 0 | 1 }) {
  const rows: [string, string[] | string][] = [
    ["Commanders", force.commanders],
    ["Strength", force.strength],
    ["Losses", force.losses],
    ["Armour", force.armour],
    ["Aircraft", force.aircraft],
    ...(force.ships?.length ? [["Ships", force.ships] as [string, string[]]] : [])
  ];
  return (
    <div className="battle-force" data-side={side}>
      <h3 className="flex items-center gap-2 border-b-2 pb-2 font-display text-2xl">
        <span className="battle-swatch" aria-hidden />
        {SIDE[side]}
      </h3>
      <p className="mt-2 text-sm text-muted">{force.name}</p>
      <dl className="mt-4 space-y-4">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-0.5">
              {Array.isArray(v) ? (
                v.length ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {v.map((x) => (
                      <li key={x} className="rounded-md border border-line bg-raised px-2 py-0.5 text-[0.95rem]">
                        {x}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-muted">None in this battle</span>
                )
              ) : (
                v
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** A battle review (lib/battles.ts): the forces, phases on a situation map, logistics and aftermath. */
export async function BattleReview({ battle: b }: { battle: Battle }) {
  const record = recordForReview(b.id);
  const scene = b.campaign ? await loadTactical(CAMPAIGN_RECORD[b.campaign]) : null;
  // The campaign scene's historical HQs, in their force's colour; each phase shows those in place on its date.
  const features = (scene?.features ?? []).map((f) => {
    const force = f.force ? record?.forces.find((x) => x.id === f.force) : undefined;
    return { f, tone: force ? toneOf(force) : null };
  });
  const map = regionMap(b, scene?.land, features);
  const hasHqs = map.phases.some((ph) => ph.hqs.length > 0);
  // Each phase's HQs as the features layer takes them (tooltips, inset, labels placed in the browser).
  const phaseItems: MapItem[][] = map.phases.map((ph) => ph.hqs.map((h) => ({ id: h.id, kind: h.kind, name: h.label, tone: h.tone, gx: h.x, gy: h.y, prio: 3 })));
  const origin = (x: number, y: number) => ({ transformOrigin: `${x.toFixed(1)}px ${y.toFixed(1)}px` });
  const i = BATTLES.indexOf(b);
  const prev = BATTLES[i - 1];
  const next = BATTLES[i + 1];
  const terrain = scene ? scene.terrain : b.theatre === "North Africa and the Mediterranean" && b.id !== "sicily" ? "desert" : "temperate";

  return (
    <article className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/battles" className="hover:text-ink">
          Battles
        </Link>
        <span aria-hidden> / </span>
        {record ? (
          <Link href={`/battles/${record.id}`} className="hover:text-ink">
            {record.name}
          </Link>
        ) : (
          <span>{b.theatre}</span>
        )}
      </nav>

      <header className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
        <div>
          <h1 className="text-5xl sm:text-6xl">{b.name}</h1>
          <p className="mt-3 text-lg text-muted">
            {b.operation && b.operation !== b.name ? `${b.operation}, ` : ""}
            {b.dates}
          </p>
          <p className="mt-6 max-w-3xl text-[1.05rem] leading-relaxed">{b.summary}</p>
        </div>
        <div className="battle-result rounded-xl border border-line bg-raised p-5" data-result={b.result}>
          <p className="flex items-center gap-2 font-display text-2xl">
            <span className="atlas-key" data-result={b.result} aria-hidden />
            {RESULT_LABEL[b.result]}
          </p>
          <p className="mt-2 text-[0.95rem]">{b.verdict}.</p>
          {record && (
            <p className="mt-4 border-t border-line pt-3 text-sm">
              <span className="text-muted">Part of </span>
              <Link href={`/battles/${record.id}`} className="font-medium text-sea underline underline-offset-4">
                {record.name}
              </Link>
              {hasScene(record.id) && <span className="text-muted">, which you can watch as a battle</span>}
            </p>
          )}
        </div>
      </header>

      <section aria-labelledby="situation" className="mt-12">
        <h2 id="situation" className="sr-only">
          Situation map
        </h2>
        <BattlePhases phases={b.phases}>
          <figure className="battle-map overflow-hidden rounded-xl border border-line">
            <ReviewStage
              id={`review-${b.id}`}
              sceneId={b.campaign && scene ? CAMPAIGN_RECORD[b.campaign] : null}
              projection={map.projection}
              phases={phaseItems}
              width={REGION.w}
              terrain={terrain}
            >
              <svg viewBox={`0 0 ${REGION.w} ${REGION.h}`} className="block h-auto w-full" role="img" aria-label={`Situation map of ${b.name}`}>
                <defs>
                  {[0, 1].map((s) => (
                    <marker key={s} id={`arrow-${s}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
                      <path d="M0,0L10,5L0,10Z" className={`battle-arrowhead side-${s}`} />
                    </marker>
                  ))}
                </defs>
                <rect width={REGION.w} height={REGION.h} className="nm-sea" />
                <path d={map.graticule} className="nm-grid" />
                {map.land.map((d, k) => (
                  <path key={k} d={d} className="nm-land" />
                ))}
                {map.ticks.x.map((t) => (
                  <text key={`x${t.label}`} x={t.at} y={16} textAnchor="middle" className="battle-tick" style={origin(t.at, 12)}>
                    {t.label}
                  </text>
                ))}
                {map.ticks.y.map((t) => (
                  <text key={`y${t.label}`} x={REGION.w - 8} y={t.at + 4} textAnchor="end" className="battle-tick" style={origin(REGION.w - 8, t.at)}>
                    {t.label}
                  </text>
                ))}
                {map.phases.map((ph, k) => (
                  <g key={k} data-phase={k} data-state={k === 0 ? "now" : "next"} className="battle-phase">
                    {ph.moves.map((m, j) => (
                      <g key={j}>
                        <path d={m.d} className="battle-move-casing" />
                        <path d={m.d} pathLength={1} className={`battle-move side-${m.side}`} markerEnd={`url(#arrow-${m.side})`} />
                        {m.label && (
                          <text x={m.lx} y={m.ly - 10} textAnchor="middle" className={`battle-move-label side-${m.side}`} style={origin(m.lx, m.ly)} data-keep>
                            {m.label}
                          </text>
                        )}
                      </g>
                    ))}
                  </g>
                ))}
                {map.places.map((p) => (
                  <g key={p.name} className={p.key ? "battle-place key" : "battle-place"} style={origin(p.x, p.y)}>
                    <circle cx={p.x} cy={p.y} r={p.key ? 5.5 : 3.5} />
                    <text x={p.x + 9} y={p.y + 4} data-keep>
                      {p.name}
                    </text>
                  </g>
                ))}
                {map.special.map((s) => (
                  <g key={s.name} className="battle-special" style={origin(s.x, s.y)}>
                    <path d={`M${s.x},${s.y - 8}L${s.x + 2.4},${s.y - 2.5}L${s.x + 8},${s.y - 2.5}L${s.x + 3.5},${s.y + 1.2}L${s.x + 5.2},${s.y + 7}L${s.x},${s.y + 3.5}L${s.x - 5.2},${s.y + 7}L${s.x - 3.5},${s.y + 1.2}L${s.x - 8},${s.y - 2.5}L${s.x - 2.4},${s.y - 2.5}Z`} />
                    <text x={s.x + 11} y={s.y - 6} data-keep>
                      {s.name}
                    </text>
                  </g>
                ))}
              </svg>
            </ReviewStage>
            <figcaption className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-4 py-2 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span className="battle-legend side-0" aria-hidden /> Allied moves
              </span>
              <span className="flex items-center gap-2">
                <span className="battle-legend side-1" aria-hidden /> Axis moves
              </span>
              {hasHqs && (
                <span className="flex items-center gap-2">
                  <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden className="battle-hq-key">
                    <path d="M1,14V1" className="battle-hq-staff" />
                    <rect x="1" y="1" width="9" height="6" className="battle-hq-flag" />
                  </svg>
                  Headquarters on the phase&apos;s date
                </span>
              )}
              {map.special.length > 0 && (
                <span className="flex items-center gap-2">
                  <span className="battle-legend-star" aria-hidden /> Special operation
                </span>
              )}
            </figcaption>
            {hasHqs && (
              <div className="sr-only">
                {b.phases.map((ph, k) =>
                  map.phases[k].hqs.length ? (
                    <p key={k}>
                      Headquarters during {ph.title} ({ph.date}): {map.phases[k].hqs.map((h) => h.name).join("; ")}.
                    </p>
                  ) : null
                )}
              </div>
            )}
          </figure>
        </BattlePhases>
      </section>

      <section aria-labelledby="forces" className="mt-16">
        <h2 id="forces" className="text-3xl">
          The forces
        </h2>
        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <ForceColumn force={b.forces[0]} side={0} />
          <ForceColumn force={b.forces[1]} side={1} />
        </div>
      </section>

      <div className="mt-16 grid gap-12 md:grid-cols-2">
        {b.special.length > 0 && (
          <section aria-labelledby="special">
            <h2 id="special" className="text-3xl">
              Special operations
            </h2>
            <ul className="mt-4 space-y-5">
              {b.special.map((s) => (
                <li key={s.name}>
                  <p className="font-display text-xl">{s.name}</p>
                  <p className="text-sm text-muted">{s.unit}</p>
                  <p className="mt-1">{s.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section aria-labelledby="logistics">
          <h2 id="logistics" className="text-3xl">
            Logistics
          </h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 marker:text-muted">
            {b.logistics.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="aftermath" className={b.special.length ? "md:col-span-2" : ""}>
          <h2 id="aftermath" className="text-3xl">
            Aftermath
          </h2>
          <p className="mt-4 max-w-3xl text-[1.05rem] leading-relaxed">{b.aftermath}</p>
        </section>
      </div>

      <nav aria-label="More battles" className="mt-16 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        {prev ? (
          <Link href={`/battles/${prev.id}`} className="group">
            <span className="block text-sm text-muted">Earlier</span>
            <span className="font-display text-2xl group-hover:text-sea">{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/battles/${next.id}`} className="group sm:text-right">
            <span className="block text-sm text-muted">Later</span>
            <span className="font-display text-2xl group-hover:text-sea">{next.name}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
