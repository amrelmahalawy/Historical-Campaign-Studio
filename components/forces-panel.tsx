/*
  Who took part in a catalogue record: each force in its tone, with its bloc,
  the nations and movements in it, and whom it fought. Server-rendered.
*/
import { BLOC_LABEL, opponents, toneOf } from "@/lib/war/forces";
import type { RecordMeta } from "@/lib/war/types";

/** "a", "a and b", "a, b and c". */
export function listOf(xs: readonly string[]): string {
  return xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

export function ForcesPanel({ record }: { record: Pick<RecordMeta, "forces" | "enemies"> }) {
  const nameOf = (id: string) => record.forces.find((f) => f.id === id)?.name ?? id;
  return (
    <ul className="forces-panel">
      {record.forces.map((f) => {
        const foes = opponents(record, f.id).map(nameOf);
        return (
          <li key={f.id} className="forces-item" data-tone={toneOf(f)}>
            <p className="flex items-center gap-2.5">
              <span className="tone-swatch" aria-hidden />
              <span className="font-display text-xl leading-tight">{f.name}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">{BLOC_LABEL[f.bloc]}</p>
            <p className="mt-2 text-[0.95rem]">{listOf(f.nations)}</p>
            {foes.length > 0 && <p className="mt-1.5 text-sm text-muted">Fought {listOf(foes)}</p>}
            {f.bloc === "civilians" && <p className="mt-1.5 text-sm text-muted">Never a party to the fighting</p>}
          </li>
        );
      })}
    </ul>
  );
}
