import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";

export type ActionState = { ok: boolean; error?: string; message?: string } | null;

/** Throw this from inside an action to show `message` to the user. */
export class UserError extends Error {}

export function fail(message: string): never {
  throw new UserError(message);
}

/**
 * Wraps a Server Action so validation and permission failures come back as
 * a readable message instead of a crash. Next's own redirect/notFound
 * signals are re-thrown untouched.
 */
export function action<T extends unknown[]>(
  fn: (...args: T) => Promise<string | void>
): (...args: T) => Promise<ActionState> {
  return async (...args: T) => {
    try {
      const message = await fn(...args);
      return { ok: true, message: message || "Saved." };
    } catch (err) {
      unstable_rethrow(err);
      if (err instanceof UserError) return { ok: false, error: err.message };
      if (err instanceof ZodError) {
        return { ok: false, error: err.issues[0]?.message || "Check the form and try again." };
      }
      console.error("Action failed:", err);
      return { ok: false, error: "Something went wrong on our side. Try again in a moment." };
    }
  };
}

/** Run `fn` inside an action and return its ActionState. */
export function run(fn: () => Promise<string | void>): Promise<ActionState> {
  return action(fn)();
}
