"use client";

import { useId, useMemo, useState } from "react";
import { Input, Select } from "@/components/ui";

export type Option = { value: string; label: string };

/**
 * Chooses who a task goes to. The lists are already limited by the server to the people and
 * units the actor may hand work to; the server checks again when the form is sent.
 */
export function AssigneePicker({
  units = [],
  users = [],
  name = "assignee",
  label = "Who is it for",
  required = false,
  defaultValue = ""
}: {
  units?: Option[];
  users?: Option[];
  name?: string;
  label?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  const [q, setQ] = useState("");
  const [value, setValue] = useState(defaultValue);
  const id = useId();
  const needle = q.trim().toLowerCase();
  const keep = (o: Option) => o.value === value || !needle || o.label.toLowerCase().includes(needle);
  const shownUnits = useMemo(() => units.filter(keep), [units, needle, value]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownUsers = useMemo(() => users.filter(keep), [users, needle, value]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = units.length + users.length;

  return (
    <div className="space-y-1.5">
      <label htmlFor={`${id}-select`} className="block text-sm font-medium">
        {label}
      </label>
      {total > 8 && (
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Type to narrow the list"
          aria-label={`Narrow the list for ${label.toLowerCase()}`}
        />
      )}
      <Select id={`${id}-select`} name={name} value={value} onChange={(e) => setValue(e.target.value)} required={required}>
        <option value="">{total ? "Choose…" : "Nobody you can give this to"}</option>
        {shownUnits.length > 0 && (
          <optgroup label="Units">
            {shownUnits.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {shownUsers.length > 0 && (
          <optgroup label="People">
            {shownUsers.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
      </Select>
    </div>
  );
}
