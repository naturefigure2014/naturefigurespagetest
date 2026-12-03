import { test } from "node:test";
import assert from "node:assert/strict";
import { selectWorksFigures } from "../src/lib/works-figures.mjs";

test("selects figure and title paths in configured order", () => {
  const entries = [
    { id: "works/example/index.md", data: { contentType: "figure" } },
    { id: "BANDAI/example/index", data: { contentType: "title" } }
  ];
  assert.deepEqual(selectWorksFigures([
    "BANDAI/example",
    "works/example"
  ], entries), [entries[1], entries[0]]);
  assert.deepEqual(selectWorksFigures(["works/example"], entries), [entries[0]]);
});

test("reports duplicate or missing paths", () => {
  const entries = [{ id: "works/example/index.md" }];
  assert.throws(() => selectWorksFigures(["works/example", "works/example/index.md"], entries), /Duplicate WORKS figure path/);
  assert.throws(() => selectWorksFigures(["works/missing/index.md"], entries), /WORKS figure not found/);
});
