"use client";

import { BulletHole } from "@/components/arms";
import { buttonClass } from "@/components/ui";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="relative mx-auto max-w-xl px-5 py-24 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <BulletHole seed={7} className="absolute left-2 top-10 w-12" />
        <BulletHole seed={13} className="absolute right-6 top-24 w-9 rotate-90" />
      </div>
      <h1 className="relative text-5xl">Lost contact</h1>
      <p className="relative mt-3 text-lg text-muted">
        The line to this page went dead. It&apos;s usually a brief database hiccup, so trying again tends to work.
      </p>
      {error.digest && <p className="relative mt-2 font-record text-sm text-muted">Reference {error.digest}</p>}
      <button type="button" onClick={() => retry()} className={`${buttonClass("signal", "lg")} relative mt-8`}>
        Try again
      </button>
    </div>
  );
}
