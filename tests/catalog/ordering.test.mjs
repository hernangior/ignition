import { strict as assert } from "node:assert";
import { test } from "node:test";
import { groupAutomations, sortWorkflows } from "../../src/modules/catalog/domain/ordering.ts";

const automation = (id, name, run_count = 0) => ({ id, name, command: "echo", directory: "", run_count });
const workflow = (id, name, run_count, ids) => ({
  id, name, run_count, icon: "code",
  steps: ids.map((automation_id) => ({ automation_id, mode: "wait" })),
});

test("active buttons precede the most used, with deterministic ties", () => {
  const items = [
    workflow(1, "Zulu", 10, []),
    workflow(2, "Beta", 1, []),
    workflow(3, "Alfa", 10, []),
    workflow(4, "Gama", 3, []),
  ];
  assert.deepEqual(sortWorkflows(items, new Set([2, 4])).map((item) => item.id), [4, 2, 3, 1]);
  assert.deepEqual(items.map((item) => item.id), [1, 2, 3, 4]);
  assert.deepEqual(sortWorkflows(items, new Set()).map((item) => item.id), [3, 1, 4, 2]);
});

test("running items stay within highlighted groups, shared items appear in each group", () => {
  const items = [automation(1, "Ativa"), automation(2, "Compartilhada", 3), automation(3, "Outra", 1), automation(4, "Avulsa")];
  const workflows = [workflow(1, "Projeto A", 0, [1, 2, 2]), workflow(2, "Projeto B", 0, [3, 2, 1])];
  const grouped = groupAutomations(items, workflows, new Set([1]));
  assert.deepEqual(grouped.groups.map((group) => group.active), [true, true]);
  assert.deepEqual(grouped.groups.map((group) => group.automations.map((item) => item.id)), [[1, 2], [1, 2, 3]]);
  assert.deepEqual(grouped.unlinked.map((item) => item.id), [4]);

  const stopped = groupAutomations(items, workflows, new Set());
  assert.deepEqual(stopped.groups.map((group) => group.automations.map((item) => item.id)), [[2, 1], [2, 3, 1]]);
  assert.deepEqual(stopped.groups.map((group) => group.active), [false, false]);
  const secondActive = groupAutomations(items, workflows, new Set([3]));
  assert.deepEqual(secondActive.groups.map((group) => group.workflow.id), [2, 1]);
  assert.deepEqual(secondActive.groups[0].automations.map((item) => item.id), [3, 2, 1]);
});
