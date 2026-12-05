import type { Metadata } from "next";
import Link from "next/link";
import { BattleAtlas } from "@/components/battle-atlas";
import { PageTitle } from "@/components/ui";
import { BATTLES, RESULT_LABEL, THEATRES } from "@/lib/battles";
import { WORLD, worldAtlas } from "@/lib/geo";

export const metadata: Metadata = {
  title: "Battles",
  description: "A situation map of the Second World War: every battle we stage, where it was fought, who fought it and who won."
};

export default function BattlesPage() {
  const atlas = worldAtlas();
  const allied = BATTLES.filter((b) => b.result === "allied").length;
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <PageTitle
        title="The war on one map"
        lead={`${BATTLES.length} battles from Dunkirk to Berlin. Select one to review it: the forces, the commanders, how it unfolded and who won.`}
      />

      <div className="mt-8">
        <BattleAtlas {...atlas} size={WORLD} />
      </div>

      <section aria-labelledby="by-theatre" className="mt-16">
        <h2 id="by-theatre" className="text-3xl">
          By theatre
        </h2>
        <p className="mt-2 text-muted">
          {allied} Allied and {BATTLES.length - allied} Axis victories, in the order they were fought.
        </p>
        <div className="mt-8 grid gap-x-10 gap-y-12 md:grid-cols-2">
          {THEATRES.map((t) => (
            <div key={t}>
              <h3 className="border-b border-ink pb-2 font-display text-xl">{t}</h3>
              <ol>
                {BATTLES.filter((b) => b.theatre === t)
                  .sort((a, b) => a.year - b.year)
                  .map((b) => (
                    <li key={b.id} className="border-b border-line">
                      <Link href={`/battles/${b.id}`} className="group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-3 py-3">
                        <span className="tabular-nums text-muted">{b.year}</span>
                        <span className="min-w-0">
                          <span className="block font-medium group-hover:text-sea">{b.name}</span>
                          <span className="block truncate text-sm text-muted">{b.dates}</span>
                        </span>
                        <span className="flex items-center gap-2 text-sm">
                          <span className="atlas-key" data-result={b.result} aria-hidden />
                          {RESULT_LABEL[b.result]}
                        </span>
                      </Link>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
