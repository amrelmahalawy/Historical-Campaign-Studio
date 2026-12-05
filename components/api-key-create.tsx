"use client";

import { useActionState, useState } from "react";
import { createApiKey, type KeyState } from "@/lib/actions/apikeys";
import { SubmitButton } from "./action-form";
import { Button, Field, Input, Notice, Select } from "./ui";

/** Creates a key and shows its secret once, in a copy box. Nothing keeps it after the page is left. */
export function ApiKeyCreate({ games }: { games: { id: number; title: string }[] }) {
  const [state, formAction] = useActionState<KeyState, FormData>(createApiKey, null);
  return (
    <div className="space-y-4">
      <form action={formAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_10rem_auto] sm:items-end">
        <Field label="Game">
          <Select name="gameId" required defaultValue={games[0]?.id ?? ""}>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Name" hint="Where it's used, e.g. Live servers.">
          <Input name="name" maxLength={60} required />
        </Field>
        <Field label="Requests a minute" hint="10 to 100,000.">
          <Input name="rateLimit" type="number" min={10} max={100000} step={1} defaultValue={1000} required />
        </Field>
        <SubmitButton pendingLabel="Creating…">Create key</SubmitButton>
      </form>

      {state && !state.ok && (
        <p role="alert" className="text-sm text-alert">
          {state.error}
        </p>
      )}

      {state?.ok && state.secret && <SecretBox key={state.secret} message={state.message} secret={state.secret} />}
    </div>
  );
}

function SecretBox({ message, secret }: { message?: string; secret: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Notice tone="ok">
      <p className="font-medium">{message} This is the only time this key is shown.</p>
      <p className="mt-1 text-sm">Copy it into your game&apos;s server-only secret store now. If you lose it, revoke it and create another.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Input readOnly value={secret} aria-label="New API key" className="flex-1 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
        <Button
          type="button"
          size="sm"
          onClick={async () => {
            await navigator.clipboard.writeText(secret);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </Notice>
  );
}
