import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  parseCompactSelection,
  toggleKey,
  toggleNumber,
  workflowGroupKey,
} from "../../src/modules/catalog/domain/compactView.ts";

test("compact selection ignores empty, broken, and unexpected stored values", () => {
  assert.deepEqual(parseCompactSelection(null), { groups: [], automations: [], panel: false });
  assert.deepEqual(parseCompactSelection(""), { groups: [], automations: [], panel: false });
  assert.deepEqual(parseCompactSelection("{"), { groups: [], automations: [], panel: false });
  assert.deepEqual(parseCompactSelection(JSON.stringify({
    groups: ["workflow:2", "", 4, "workflow:2", "unlinked"],
    automations: [3, 0, -1, 3.5, "8", 3],
    panel: "true",
  })), { groups: ["workflow:2", "unlinked"], automations: [3], panel: false });
  assert.deepEqual(parseCompactSelection(JSON.stringify({ panel: true })), {
    groups: [],
    automations: [],
    panel: true,
  });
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
