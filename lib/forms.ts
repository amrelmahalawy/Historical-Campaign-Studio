import { z } from "zod";

/** One question on an application form. */
export const FormField = z.object({
  name: z
    .string()
    .trim()
    .regex(/^[a-z0-9_]{1,40}$/, "Field keys use lowercase letters, numbers and _."),
  label: z.string().trim().min(1, "Every question needs a label.").max(200),
  type: z.enum(["text", "textarea", "select"]),
  options: z.array(z.string().trim().min(1).max(100)).max(30).default([]),
  required: z.boolean().default(true),
  help: z.string().trim().max(300).optional()
});
export type FormField = z.infer<typeof FormField>;

export const FormFields = z
  .array(FormField)
  .max(40, "A form can have up to 40 questions.")
  .refine((fs) => new Set(fs.map((f) => f.name)).size === fs.length, "Two questions share the same key.")
  .refine((fs) => fs.every((f) => f.type !== "select" || f.options.length > 0), "Choice questions need at least one option.");

/** Read stored questions leniently (older forms may lack keys or `required`). */
export function parseFields(raw: unknown): FormField[] {
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: FormField[] = [];
  list.forEach((f, i) => {
    if (!f || typeof f !== "object") return;
    const o = f as Record<string, unknown>;
    let name = String(o.name || o.label || `q${i + 1}`)
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40) || `q${i + 1}`;
    while (seen.has(name)) name = `${name}_${i}`;
    const r = FormField.safeParse({
      ...o,
      name,
      type: ["text", "textarea", "select"].includes(String(o.type)) ? o.type : "text",
      options: Array.isArray(o.options) ? o.options.map(String).filter(Boolean) : []
    });
    if (r.success) {
      seen.add(name);
      out.push(r.data);
    }
  });
  return out;
}

/** Check submitted answers against the form's own questions. */
export function validateAnswers(fields: FormField[], fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of fields) {
    const raw = String(fd.get(`answer_${f.name}`) ?? "").trim();
    const max = f.type === "textarea" ? 4000 : 300;
    if (!raw) {
      if (f.required) throw new z.ZodError([{ code: "custom", path: [f.name], message: `Answer “${f.label}”.`, input: raw }]);
      continue;
    }
    if (raw.length > max) {
      throw new z.ZodError([{ code: "custom", path: [f.name], message: `“${f.label}” is too long (max ${max}).`, input: raw }]);
    }
    if (f.type === "select" && !f.options.includes(raw)) {
      throw new z.ZodError([{ code: "custom", path: [f.name], message: `Pick one of the options for “${f.label}”.`, input: raw }]);
    }
    out[f.name] = raw;
  }
  return out;
}
