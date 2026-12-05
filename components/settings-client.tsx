"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Markdown } from "./markdown";
import { buttonClass, cx } from "./ui";

function snapshot(form: HTMLFormElement) {
  const fd = new FormData(form);
  return JSON.stringify([...fd.entries()].filter(([k]) => !k.startsWith("$ACTION")).map(([k, v]) => [k, String(v)]));
}

/**
 * Sits inside a settings form. Once anything changes it slides up a bar with
 * Discard and Save, and warns before leaving the page with unsaved changes.
 */
export function UnsavedBar({ saveLabel = "Save changes" }: { saveLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const base = useRef("");
  const [dirty, setDirty] = useState(false);
  const { pending } = useFormStatus();
  const wasPending = useRef(false);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    base.current = snapshot(form);
    const check = () => setDirty(snapshot(form) !== base.current);
    form.addEventListener("input", check);
    form.addEventListener("change", check);
    return () => {
      form.removeEventListener("input", check);
      form.removeEventListener("change", check);
    };
  }, []);

  useEffect(() => {
    if (wasPending.current && !pending) {
      const form = ref.current?.closest("form");
      // Saved: what's on screen is now the stored version.
      if (form && !form.parentElement?.querySelector('[role="alert"]')) {
        base.current = snapshot(form);
        setDirty(false);
      }
    }
    wasPending.current = pending;
  }, [pending]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <div ref={ref} aria-live="polite">
      <div
        className={cx(
          "fixed inset-x-0 bottom-4 z-40 mx-auto flex w-[min(40rem,calc(100vw-2rem))] items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 shadow-[0_18px_50px_rgb(0_0_0/0.22)] transition-[translate,opacity] duration-300",
          dirty || pending ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        )}
      >
        <span className="size-2 shrink-0 rounded-full bg-signal" aria-hidden />
        <span className="flex-1 text-[0.95rem]">{pending ? "Saving…" : "You have unsaved changes"}</span>
        <button
          type="button"
          disabled={pending}
          className={buttonClass("ghost", "sm")}
          onClick={() => {
            const form = ref.current?.closest("form");
            if (!form) return;
            form.reset();
            requestAnimationFrame(() => {
              form.dispatchEvent(new Event("input", { bubbles: true }));
            });
          }}
        >
          Discard
        </button>
        <button type="submit" disabled={pending} className={buttonClass("sea", "sm")}>
          {pending ? "Saving…" : saveLabel}
        </button>
      </div>
    </div>
  );
}

/** Text input with a live character count against its limit. */
export function CountedInput({ maxLength, className, ...props }: ComponentProps<"input"> & { maxLength: number }) {
  const [n, setN] = useState(String(props.defaultValue ?? "").length);
  return (
    <div className="relative">
      <input
        {...props}
        maxLength={maxLength}
        onInput={(e) => setN(e.currentTarget.value.length)}
        className={cx(
          "field-input pr-16",
          className
        )}
      />
      <span className={cx("pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs tabular-nums", n > maxLength * 0.9 ? "text-alert" : "text-muted")}>
        {n}/{maxLength}
      </span>
    </div>
  );
}

export function CountedTextarea({ maxLength, className, ...props }: ComponentProps<"textarea"> & { maxLength: number }) {
  const [n, setN] = useState(String(props.defaultValue ?? "").length);
  return (
    <div>
      <textarea
        {...props}
        maxLength={maxLength}
        onInput={(e) => setN(e.currentTarget.value.length)}
        className={cx(
          "field-input",
          className
        )}
      />
      <span className={cx("mt-1 block text-right text-xs tabular-nums", n > maxLength * 0.9 ? "text-alert" : "text-muted")}>
        {n}/{maxLength}
      </span>
    </div>
  );
}

/** Watches named fields of the surrounding form, for previews. */
function useFields(names: string[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const key = names.join(",");
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const read = () => {
      const out: Record<string, string> = {};
      for (const n of key.split(",")) {
        const el = form.elements.namedItem(n);
        if (el instanceof HTMLInputElement && el.type === "checkbox") out[n] = el.checked ? "on" : "";
        else if (el && "value" in el) out[n] = String((el as { value: string }).value);
      }
      setValues(out);
    };
    read();
    form.addEventListener("input", read);
    form.addEventListener("change", read);
    return () => {
      form.removeEventListener("input", read);
      form.removeEventListener("change", read);
    };
  }, [key]);
  return [ref, values] as const;
}

export function HeroPreview() {
  const [ref, v] = useFields(["hero_title", "hero_subtitle"]);
  return (
    <div ref={ref} className="overflow-hidden rounded-lg border border-line bg-surface">
      <p className="border-b border-line px-4 py-1.5 text-xs text-muted">Preview of the home page headline</p>
      <div className="px-5 py-5">
        <p className="font-display text-3xl uppercase leading-[0.95] text-ink">{v.hero_title || "Your headline"}</p>
        <p className="mt-3 max-w-md text-[0.95rem] text-muted">{v.hero_subtitle || "Introduction text appears here."}</p>
      </div>
    </div>
  );
}

const TONES: Record<string, string> = {
  info: "bg-sea text-paper",
  alert: "bg-alert text-paper",
  ok: "bg-ok text-paper",
  signal: "bg-signal text-on-signal"
};

export function BannerPreview() {
  const [ref, v] = useFields(["banner_enabled", "banner_text", "banner_tone", "banner_link"]);
  const on = v.banner_enabled === "on";
  return (
    <div ref={ref} className="overflow-hidden rounded-lg border border-line">
      <p className="border-b border-line bg-surface px-4 py-1.5 text-xs text-muted">{on ? "Visitors see this across the top of every page" : "Hidden until you tick Show the notice"}</p>
      <div className={cx("px-4 py-2 text-center text-[0.95rem] transition-opacity", TONES[v.banner_tone] || TONES.info, !on && "opacity-40")}>
        {v.banner_text || "Write a short notice, such as a maintenance window or an event."}
        {v.banner_link && <span className="ml-2 underline underline-offset-2">Read more</span>}
      </div>
    </div>
  );
}

/** Sticky list of the settings sections that highlights the one in view. */
export function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(sections[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setCurrent(vis.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [sections]);
  return (
    <nav aria-label="Settings sections" className="hidden xl:block">
      <ul className="sticky top-24 space-y-0.5 border-l border-line">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className={cx("-ml-px block border-l-2 py-1 pl-3 text-sm transition-colors", current === s.id ? "border-sea font-medium text-ink" : "border-transparent text-muted hover:text-ink")}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A Markdown text box with a Preview tab, for the Rules, Privacy and Terms pages. */
export function MarkdownField({ name, label, defaultValue, maxLength, href }: { name: string; label: string; defaultValue: string; maxLength: number; href: string }) {
  const [text, setText] = useState(defaultValue);
  const [preview, setPreview] = useState(false);
  const id = `md-${name}`;
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <div role="group" aria-label={`${label} view`} className="ml-auto inline-flex rounded-md border border-line p-0.5 text-sm">
          {[false, true].map((p) => (
            <button
              key={String(p)}
              type="button"
              aria-pressed={preview === p}
              onClick={() => setPreview(p)}
              className={cx("rounded px-2.5 py-0.5", preview === p ? "bg-sea text-paper" : "text-muted hover:text-ink")}
            >
              {p ? "Preview" : "Write"}
            </button>
          ))}
        </div>
        <a href={href} target="_blank" rel="noreferrer" className="text-sm text-sea hover:underline">
          Open page
        </a>
      </div>
      {/* The textarea stays in the form while previewing, so its text is still saved. */}
      <div className={cx(preview && "hidden")}>
        <CountedTextarea id={id} name={name} defaultValue={defaultValue} rows={10} maxLength={maxLength} onChange={(e) => setText(e.currentTarget.value)} />
      </div>
      {preview && (
        <div className="min-h-40 rounded-md border border-line bg-surface px-4 py-3">
          {text.trim() ? <Markdown source={text} /> : <p className="text-muted">Nothing written yet.</p>}
        </div>
      )}
      <p className="mt-1 text-sm text-muted">Markdown works here: **bold**, ## headings, - lists and [links](https://example.com).</p>
    </div>
  );
}
