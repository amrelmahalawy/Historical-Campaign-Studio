import { test } from "node:test";
import assert from "node:assert/strict";
import { draftNotes } from "@/lib/tasks/notes";

test("draftNotes lists tasks as bullets under Changes", () => {
  assert.equal(
    draftNotes([
      { title: "Matilda II tracks", area: "dev" },
      { title: "Tobruk spawn fix", area: "dev" }
    ]),
    "## Changes\n\n- Matilda II tracks\n- Tobruk spawn fix\n"
  );
});

test("draftNotes of nothing is empty", () => {
  assert.equal(draftNotes([]), "");
});
