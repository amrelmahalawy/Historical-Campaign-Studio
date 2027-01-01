"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { BODY_LIMITS } from "@/lib/social/rules";
import { Button, cx } from "./ui";

/**
 * A small modal that asks for a reason: reporting a post or comment, or a moderator removing
 * one. The native <dialog> traps focus, closes on Escape and hands focus back to the button
 * that opened it. That button stays focusable when it can't be used again ("Reported"): it is
 * marked aria-disabled instead of disabled, so focus never falls back to the page.
 */
export function ReasonDialog({
  label,
  title,
  lead,
  submitLabel,
  pendingLabel,
  danger = false,
  disabled = false,
  buttonClassName,
  extra,
  onSubmit
}: {
  /** The text on the button that opens it. */
  label: string;
  title: string;
  lead?: string;
  submitLabel: string;
  pendingLabel: string;
  danger?: boolean;
  disabled?: boolean;
  buttonClassName?: string;
  /** More to show under the lead, rendered only while the dialog is open (it may fetch). */
  extra?: React.ReactNode;
  /** Returns an error to show, or null when done (the dialog closes). */
  onSubmit: (reason: string) => Promise<string | null>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const fieldId = useId();
  const max = BODY_LIMITS.report;
  const used = [...reason].length;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={cx("post-action", buttonClassName)}
        aria-disabled={disabled || undefined}
        aria-haspopup="dialog"
        onClick={() => {
          if (!disabled) setOpen(true);
        }}
      >
        {label}
      </button>
      <dialog ref={dialog} className="reason-dialog" aria-labelledby={`${fieldId}-t`} onClose={() => setOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pending) return;
            setError("");
            start(async () => {
              const problem = await onSubmit(reason);
              if (problem) setError(problem);
              else {
                setReason("");
                setOpen(false);
              }
            });
          }}
          className="space-y-3 p-5"
        >
          <h2 id={`${fieldId}-t`} className="text-2xl">
            {title}
          </h2>
          {lead && <p className="text-[0.95rem] text-muted">{lead}</p>}
          {open && extra}
          <label htmlFor={fieldId} className="block text-sm font-medium">
            Reason
          </label>
          <textarea
            id={fieldId}
            className="field-input"
            rows={4}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-describedby={`${fieldId}-n`}
            autoFocus
          />
          <p id={`${fieldId}-n`} className={cx("text-sm", used > max ? "text-alert" : "text-muted")}>
            {used} of {max} characters
          </p>
          {error && (
            <p role="alert" className="text-sm text-alert">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant={danger ? "danger" : "sea"} size="sm" disabled={pending || !reason.trim() || used > max}>
              {pending ? pendingLabel : submitLabel}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
