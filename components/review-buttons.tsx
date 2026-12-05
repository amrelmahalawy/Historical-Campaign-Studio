"use client";

import { useFormStatus } from "react-dom";
import { buttonClass } from "./ui";

/** Accept / reject submit buttons; the clicked one's value is sent as "decision". */
export function ReviewButtons() {
  const { pending } = useFormStatus();
  return (
    <div className="flex gap-2">
      <button type="submit" name="decision" value="accepted" disabled={pending} className={buttonClass("sea")}>
        Accept
      </button>
      <button type="submit" name="decision" value="rejected" disabled={pending} className={buttonClass("danger")}>
        Don&apos;t accept
      </button>
    </div>
  );
}
