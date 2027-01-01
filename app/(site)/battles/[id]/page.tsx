import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BattleReview } from "@/components/battle-review";
import { WarRecord } from "@/components/war-record";
import { BATTLES, battleById } from "@/lib/battles";
import { CATALOGUE, recordById } from "@/lib/war/catalogue";
import { formatSpan } from "@/lib/war/dates";

/** Every catalogue record and every battle review; their ids never collide (tests/war.test.ts). */
export function generateStaticParams() {
  return [...CATALOGUE.map((r) => ({ id: r.id })), ...BATTLES.map((b) => ({ id: b.id }))];
}

export async function generateMetadata({ params }: PageProps<"/battles/[id]">): Promise<Metadata> {
  const { id } = await params;
  const r = recordById(id);
  if (r) return { title: r.name, description: `${r.name}, ${formatSpan(r.start, r.end)}: the forces, dates and sources.` };
  const b = battleById(id);
  return b ? { title: b.name, description: `${b.dates}. ${b.verdict}.` } : {};
}

export default async function BattlePage({ params }: PageProps<"/battles/[id]">) {
  const { id } = await params;
  const r = recordById(id);
  if (r) return <WarRecord record={r} />;
  const b = battleById(id);
  if (!b) notFound();
  return <BattleReview battle={b} />;
}
