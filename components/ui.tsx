import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

type Variant = "signal" | "sea" | "quiet" | "danger" | "ghost";

const variants: Record<Variant, string> = {
  signal: "bg-signal text-on-signal hover:brightness-105 shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)]",
  sea: "bg-sea text-paper hover:bg-sea-strong",
  quiet: "border border-line bg-raised text-ink hover:border-sea",
  danger: "border border-alert/50 text-alert hover:bg-alert hover:text-paper",
  ghost: "text-muted hover:text-ink"
};

const base =
  "press inline-flex items-center justify-center gap-2 rounded-md font-medium disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

const sizes = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-[0.95rem]",
  lg: "h-12 px-6 text-base"
};

export function buttonClass(variant: Variant = "quiet", size: keyof typeof sizes = "md") {
  return cx(base, variants[variant], sizes[size]);
}

export function Button({
  variant = "quiet",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: keyof typeof sizes }) {
  return <button className={cx(buttonClass(variant, size), className)} {...props} />;
}

export function ButtonLink({
  variant = "quiet",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: keyof typeof sizes }) {
  return <Link className={cx(buttonClass(variant, size), className)} {...props} />;
}

export function Field({
  label,
  hint,
  children,
  className
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cx("field-input", props.className)} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea rows={4} {...props} className={cx("field-input", props.className)} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cx("field-input", props.className)} />;
}

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className="flex items-start gap-2.5 text-[0.95rem]">
      <input type="checkbox" className="mt-1 size-4 accent-[var(--sea)]" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function PageTitle({
  title,
  lead,
  actions,
  className
}: {
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {lead && <p className="mt-3 text-lg text-muted">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-6 py-10 text-center">
      <p className="font-display text-xl">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "ok"; children: ReactNode }) {
  const tones = {
    info: "border-sea/40 bg-sea/8",
    error: "border-alert/50 bg-alert/8 text-alert",
    ok: "border-ok/50 bg-ok/8"
  };
  return <div className={cx("rounded-md border px-4 py-3 text-[0.95rem]", tones[tone])}>{children}</div>;
}

export function RoleChip({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm"
      style={{ borderColor: `${color}66`, color: "var(--ink)" }}
    >
      <span className="size-2 rounded-full" style={{ background: color }} aria-hidden />
      {name}
    </span>
  );
}

export function Avatar({
  src,
  name,
  size = 40,
  className
}: {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className={cx("shrink-0 rounded-full object-cover", className)}
        style={{ width: size, height: size }}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-sea/15 font-display text-sea",
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials || "?"}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "border-signal/60 text-ink",
    accepted: "border-ok/60 text-ok",
    rejected: "border-alert/60 text-alert",
    open: "border-ok/60 text-ok",
    closed: "border-line text-muted"
  };
  const label: Record<string, string> = {
    pending: "Waiting for review",
    accepted: "Accepted",
    rejected: "Not accepted",
    open: "Open",
    closed: "Closed"
  };
  return (
    <span className={cx("inline-block rounded-full border px-2.5 py-0.5 text-sm", map[status] || "border-line")}>
      {label[status] || status}
    </span>
  );
}

export function formatDate(value: string | Date | null | undefined, withTime = false) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value.includes("T") || value.endsWith("Z") ? value : value.replace(" ", "T") + "Z") : value;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {})
  });
}

/** "today", "yesterday", "3 days ago", "2 weeks ago", "5 months ago": how long ago something shipped, in whole days. */
export function timeAgo(value: Date, now: Date = new Date()) {
  const day = 86_400_000;
  const startOf = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const days = Math.max(0, Math.round((startOf(now) - startOf(value)) / day));
  const rtf = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });
  if (days < 7) return rtf.format(-days, "day");
  if (days < 30) return rtf.format(-Math.floor(days / 7), "week");
  if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
  return rtf.format(-Math.floor(days / 365), "year");
}
