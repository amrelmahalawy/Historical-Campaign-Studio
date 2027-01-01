"use client";

import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ColorField } from "@/components/pickers";
import { Field, Input, Select } from "@/components/ui";
import { createTitle } from "@/lib/actions/titles";
import { RULE_KINDS, describe, parseRule, ruleFromForm, type RuleKind } from "@/lib/titles/rules";

/*
  Create a title: granted by staff, or earned by a rule. The rule builder shows the fields the
  chosen kind needs and previews the rule in plain words with describe(), the same text members
  and staff see afterwards. The server action re-checks everything with parseRule.
*/

type Option = { id: number; name: string };

export function NewTitleForm({ medals, games }: { medals: Option[]; games: Option[] }) {
  const [round, setRound] = useState(0);
  return (
    <ActionForm action={createTitle} onSuccess={() => setRound((r) => r + 1)} className="space-y-5">
      <Fields key={round} medals={medals} games={games} />
      <SubmitButton>Create title</SubmitButton>
    </ActionForm>
  );
}

function Fields({ medals, games }: { medals: Option[]; games: Option[] }) {
  const [kind, setKind] = useState<"granted" | "earned">("granted");
  const [rule, setRule] = useState<Record<string, string>>({ ruleKind: "days_served", days: "365" });
  const set = (k: string) => (e: { target: { value: string } }) => setRule((r) => ({ ...r, [k]: e.target.value }));
  const ruleKind = rule.ruleKind as RuleKind;
  const parsed = parseRule(ruleFromForm(rule));
  const names = { medals: new Map(medals.map((m) => [m.id, m.name])), games: new Map(games.map((g) => [g.id, g.name])) };
  const needsGame = ruleKind === "game_level" || ruleKind === "game_stat";
  const preview = parsed.ok ? describe(parsed.rule, names) : parsed.error;
  // Screen readers hear the rule only when it turns valid or invalid, not on every keystroke.
  const [wasOk, setWasOk] = useState(parsed.ok);
  const [said, setSaid] = useState("");
  if (parsed.ok !== wasOk) {
    setWasOk(parsed.ok);
    setSaid(parsed.ok ? `Rule is complete: ${preview}` : `Rule needs fixing: ${preview}`);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" hint="Shown under the member's name, up to 40 characters.">
          <Input name="name" maxLength={40} required placeholder="Old guard" />
        </Field>
        <Field label="Colour">
          <ColorField name="color" defaultValue="#8C5A06" />
        </Field>
        <Field label="What it means" className="sm:col-span-2" hint="Optional, up to 200 characters. Shown when someone hovers the title.">
          <Input name="description" maxLength={200} />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">How members get it</legend>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2">
            <input type="radio" name="kind" value="granted" checked={kind === "granted"} onChange={() => setKind("granted")} className="accent-[var(--sea)]" />
            Granted by staff
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="kind" value="earned" checked={kind === "earned"} onChange={() => setKind("earned")} className="accent-[var(--sea)]" />
            Earned by a rule
          </label>
        </div>
      </fieldset>

      {kind === "earned" && (
        <div className="space-y-4 rounded-lg border border-line bg-surface p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Earned for">
              <Select name="ruleKind" value={ruleKind} onChange={set("ruleKind")}>
                {RULE_KINDS.map((k) => (
                  <option key={k.kind} value={k.kind}>
                    {k.label}
                  </option>
                ))}
              </Select>
            </Field>
            {ruleKind === "days_served" && (
              <Field label="Days since joining, at least">
                <Input name="days" type="number" min={1} max={36500} value={rule.days ?? ""} onChange={set("days")} required />
              </Field>
            )}
            {ruleKind === "medal_count" && (
              <Field label="Medals held, at least" hint="Revoked medals don't count.">
                <Input name="count" type="number" min={1} max={1000} value={rule.count ?? ""} onChange={set("count")} required />
              </Field>
            )}
            {ruleKind === "holds_medal" && (
              <Field label="Medal">
                <Select name="medalId" value={rule.medalId ?? ""} onChange={set("medalId")} required>
                  <option value="" disabled>
                    Choose a medal
                  </option>
                  {medals.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            {needsGame && (
              <Field label="Game">
                <Select name="gameId" value={rule.gameId ?? ""} onChange={set("gameId")} required>
                  <option value="" disabled>
                    Choose a game
                  </option>
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            {ruleKind === "game_level" && (
              <Field label="Level, at least">
                <Input name="level" type="number" min={1} max={100000} value={rule.level ?? ""} onChange={set("level")} required />
              </Field>
            )}
            {ruleKind === "game_stat" && (
              <>
                <Field label="Stat name" hint="As the game reports it, for example kills or tanks_destroyed.">
                  <Input name="stat" maxLength={32} pattern="[a-z0-9_]{1,32}" value={rule.stat ?? ""} onChange={set("stat")} required />
                </Field>
                <Field label="Value, at least">
                  <Input name="value" type="number" min={1} value={rule.value ?? ""} onChange={set("value")} required />
                </Field>
              </>
            )}
          </div>
          <p className="text-sm">
            <span className="text-muted">Rule: </span>
            {parsed.ok ? <span className="font-medium">{preview}</span> : <span className="text-alert">{preview}</span>}
          </p>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {said}
          </p>
          <p className="text-sm text-muted">Once earned, a title is kept, even if the member later stops meeting the rule.</p>
        </div>
      )}
    </div>
  );
}
