import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  COMPACT_SELECTION_VERSION,
  emptyCompactSelection,
  parseCompactSelection,
  toggleKey,
  toggleNumber,
  workflowGroupKey,
} from "../../src/modules/catalog/domain/compactView.ts";

const compactStart = { groups: [], automations: [], panel: true, library: true, version: COMPACT_SELECTION_VERSION };

test("compact selection starts the panel and the library in the compact view", () => {
  assert.deepEqual(emptyCompactSelection(), compactStart);
  assert.deepEqual(parseCompactSelection(null), compactStart);
  assert.deepEqual(parseCompactSelection(""), compactStart);
  assert.deepEqual(parseCompactSelection("{"), compactStart);
});

test("compact selection ignores empty, broken, and unexpected stored values", () => {
  assert.deepEqual(parseCompactSelection(JSON.stringify({
    groups: ["workflow:2", "", 4, "workflow:2", "unlinked"],
    automations: [3, 0, -1, 3.5, "8", 3],
    panel: "true",
    library: "true",
    version: COMPACT_SELECTION_VERSION,
  })), { groups: ["workflow:2", "unlinked"], automations: [3], panel: true, library: true, version: COMPACT_SELECTION_VERSION });
  assert.deepEqual(parseCompactSelection(JSON.stringify({ panel: true, library: true, version: COMPACT_SELECTION_VERSION })), compactStart);
  assert.deepEqual(parseCompactSelection(JSON.stringify({ panel: false, library: false, version: COMPACT_SELECTION_VERSION })), {
    groups: [],
    automations: [],
    panel: false,
    library: false,
    version: COMPACT_SELECTION_VERSION,
  });
});

test("stored compact choices from before the compact start migrate to the compact view", () => {
  assert.deepEqual(parseCompactSelection(JSON.stringify({
    groups: ["unlinked"],
    automations: [4],
    panel: false,
  })), { groups: ["unlinked"], automations: [4], panel: true, library: true, version: COMPACT_SELECTION_VERSION });
});

test("toggling a group or automation adds it once and removes it without changing the source", () => {
  const groups = ["unlinked"];
  const automations = [4];
  assert.deepEqual(toggleKey(groups, workflowGroupKey(7)), ["unlinked", "workflow:7"]);
  assert.deepEqual(toggleKey(["unlinked", "workflow:7"], "workflow:7"), ["unlinked"]);
  assert.deepEqual(toggleNumber(automations, 9), [4, 9]);
  assert.deepEqual(toggleNumber([4, 9], 4), [9]);
  assert.deepEqual(groups, ["unlinked"]);
  assert.deepEqual(automations, [4]);
});
