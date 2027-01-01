/*
  A catalogue record (lib/war/catalogue.ts) as /battles/[id] shows it: dates,
  forces, the scene when it has one (the map drawn here, the battle loaded on
  demand), phases, outcome, aftermath, civilians and sources. Records
  without a scene show "Animation coming" with their dates, forces and
  sources.
*/
import Link from "next/link";
import { CampaignMap } from "@/components/campaign-map";
import { ForcesPanel } from "@/components/forces-panel";
import { RecordTheatre } from "@/components/record-theatre";
import { SceneMap, sceneBox, sceneLegend, scenePhases } from "@/components/scene-map";
import { SceneTheatre } from "@/components/scene-theatre";
import { BATTLES } from "@/lib/battles";
import { formatClock, projector } from "@/lib/campaigns";
import { fitScript } from "@/lib/landing/fit";
import { KIND_LABEL, childrenOf, headingLabel, recordById } from "@/lib/war/catalogue";
import { formatDate, formatSpan } from "@/lib/war/dates";
import { TONE_HEX, toneOf } from "@/lib/war/forces";
import { loadScene } from "@/lib/war/load";
import type { AirData, CommandData, NavalData, OperationalData, RecordMeta, Source, TacticalData } from "@/lib/war/types";

function SourceItem({ s }: { s: Source }) {
  const title = <cite className="not-italic">{s.title}</cite>;
  return (
    <li>
      {s.author && `${s.author}, `}
      {s.url ? (
        <a href={s.url} className="text-sea underline underline-offset-4" rel="noopener noreferrer">
          {title}
        </a>
      ) : (
        title
      )}
      {s.year && ` (${s.year})`}
      {s.page && `, ${s.page}`}
      {s.kind === "official" && <span className="text-muted">, official history</span>}
    </li>
  );
}

export async function WarRecord({ record: r }: { record: RecordMeta }) {
  const scene = await loadScene(r.id);
  const tactical = scene?.kind === "tactical" ? (scene.data as TacticalData) : null;
  const parent = r.parent ? recordById(r.parent) : undefined;
  const children = childrenOf(r.id);
  const reviews = (r.reviews ?? []).map((id) => BATTLES.find((b) => b.id === id)!).filter(Boolean);
  const where = headingLabel(r.headings[0]);
  const stageId = "record-stage";
  const box = tactical ? projector(tactical).box : null;
  // A front or theatre (operational), a headquarters (command), a war at sea (naval) or in the air (air): the canvas renderer for its kind (plan Tasks 8b, 8c).
  const wide = scene && scene.kind !== "tactical" ? scene : null;
  const wideBox = wide ? sceneBox(wide) : null;

  return (
    <article>
      <div className="bg-paper text-ink" data-theme="dark">
        <div className="mx-auto max-w-7xl px-5 pb-8 pt-12 sm:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/battles" className="hover:text-ink">
              Battles
            </Link>
            <span aria-hidden> / </span>
            {parent ? (
              <Link href={`/battles/${parent.id}`} className="hover:text-ink">
                {parent.name}
              </Link>
            ) : (
              <span>{where.group ? `${where.group}, ${where.name}` : where.name}</span>
            )}
          </nav>
          <h1 className="mt-4 text-5xl sm:text-6xl">{r.name}</h1>
          <p className="mt-3 text-lg">
            {formatSpan(r.start, r.end)}
            <span className="text-muted"> · {KIND_LABEL[r.kind]}</span>
          </p>
          {r.datesNote && <p className="mt-2 max-w-3xl text-sm text-muted">{r.datesNote}</p>}
          {scene && <p className="mt-6 max-w-3xl text-[1.05rem] leading-relaxed">{scene.summary}</p>}
        </div>

        {tactical && box ? (
          <>
            <RecordTheatre
              stageId={stageId}
              sceneId={r.id}
              box={box}
              terrain={tactical.terrain}
              weather={tactical.weather}
              sides={tactical.sides.map((id) => {
                const f = r.forces.find((x) => x.id === id)!;
                return { id, name: f.name, color: TONE_HEX[toneOf(f)].dark };
              })}
              clock={formatClock(tactical)}
              opening={tactical.opening}
            >
              <CampaignMap campaign={tactical} />
            </RecordTheatre>
            {/* Before the first paint: fit the map to this screen. */}
            <script dangerouslySetInnerHTML={{ __html: fitScript(stageId, box) }} />
          </>
        ) : wide && wideBox ? (
          <>
            <SceneTheatre
              stageId={stageId}
              sceneId={r.id}
              kind={wide.kind}
              box={wideBox}
              bbox={(wide.data as OperationalData | CommandData | NavalData | AirData).bbox}
              phases={scenePhases(wide, r)}
              legend={sceneLegend(wide, r)}
            >
              <SceneMap scene={wide} record={r} />
            </SceneTheatre>
            <script dangerouslySetInnerHTML={{ __html: fitScript(stageId, wideBox) }} />
          </>
        ) : (
          <div className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
            <div className="record-coming">
              <p className="font-display text-3xl">Animation coming</p>
              <p className="mt-2 max-w-2xl text-muted">
                This {KIND_LABEL[r.kind].toLowerCase()} has no battle scene yet. Its dates, the forces that fought it and its sources are below.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <section aria-labelledby="forces">
          <h2 id="forces" className="text-3xl">
            Who fought
          </h2>
          <div className="mt-6">
            <ForcesPanel record={r} />
          </div>
        </section>

        {scene && (
          <>
            <section aria-labelledby="phases" className="mt-16">
              <h2 id="phases" className="text-3xl">
                How it unfolded
              </h2>
              <ol className="record-phases mt-6">
                {scene.phases.map((p) => (
                  <li key={p.date + p.title}>
                    <time dateTime={p.date} className="text-sm tabular-nums text-muted">
                      {formatDate(p.date)}
                    </time>
                    <p className="font-display text-xl leading-tight">{p.title}</p>
                    <p className="mt-1">{p.text}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="mt-16 grid gap-12 md:grid-cols-2">
              <section aria-labelledby="outcome">
                <h2 id="outcome" className="text-3xl">
                  Outcome
                </h2>
                <p className="mt-4 leading-relaxed">{scene.outcome}</p>
              </section>
              <section aria-labelledby="aftermath">
                <h2 id="aftermath" className="text-3xl">
                  Aftermath
                </h2>
                <p className="mt-4 leading-relaxed">{scene.aftermath}</p>
              </section>
              {scene.civilians && (
                <section aria-labelledby="civilians" className="md:col-span-2">
                  <h2 id="civilians" className="text-3xl">
                    Civilians
                  </h2>
                  <p className="mt-4 max-w-3xl leading-relaxed">{scene.civilians}</p>
                </section>
              )}
            </div>
          </>
        )}

        <section aria-labelledby="sources" className="mt-16">
          <h2 id="sources" className="text-3xl">
            Sources
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-muted">
            {scene?.sources.map((s) => <SourceItem key={s.title} s={s} />)}
            <li>
              <a href={r.wikipedia} className="text-sea underline underline-offset-4" rel="noopener noreferrer">
                {r.name} on Wikipedia
              </a>
              <span className="text-muted">, the article the dates and forces come from</span>
            </li>
          </ul>
        </section>

        {(parent || children.length > 0 || reviews.length > 0) && (
          <nav aria-label="Related" className="record-related mt-16 border-t border-line pt-8">
            {parent && (
              <div>
                <h2 className="text-sm text-muted">Part of</h2>
                <p className="mt-1">
                  <Link href={`/battles/${parent.id}`} className="font-medium hover:text-sea">
                    {parent.name}
                  </Link>
                </p>
              </div>
            )}
            {children.length > 0 && (
              <div>
                <h2 className="text-sm text-muted">Within it</h2>
                <ul className="mt-1 space-y-1">
                  {children.map((c) => (
                    <li key={c.id}>
                      <Link href={`/battles/${c.id}`} className="font-medium hover:text-sea">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {reviews.length > 0 && (
              <div>
                <h2 className="text-sm text-muted">Battle reviews</h2>
                <ul className="mt-1 space-y-1">
                  {reviews.map((b) => (
                    <li key={b.id}>
                      <Link href={`/battles/${b.id}`} className="font-medium hover:text-sea">
                        {b.name}
                      </Link>
                      <span className="text-sm text-muted"> {b.year}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </nav>
        )}
      </div>
    </article>
  );
}
