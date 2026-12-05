import type { ReactNode } from "react";

/** A list row that opens into its edit form (works without JavaScript). */
export function EditableRow({ summary, children, open }: { summary: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <li className="rounded-lg border border-line bg-raised">
      <details className="group" open={open}>
        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0 flex-1">{summary}</div>
          <span className="text-sm text-sea group-open:hidden">Edit</span>
          <span className="hidden text-sm text-muted group-open:inline">Close</span>
        </summary>
        <div className="border-t border-line px-4 py-5">{children}</div>
      </details>
    </li>
  );
}

export function NewItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group rounded-lg border border-dashed border-line">
      <summary className="cursor-pointer list-none px-4 py-3 font-medium text-sea [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">+ {label}</span>
        <span className="hidden text-muted group-open:inline">Cancel</span>
      </summary>
      <div className="border-t border-dashed border-line px-4 py-5">{children}</div>
    </details>
  );
}
