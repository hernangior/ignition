import { strict as assert } from "node:assert";
import { test } from "node:test";
import { applyRunEvent, isActive } from "../../src/modules/execution/domain/execution.ts";

const execution = (id, status = "running") => ({
  id, workflowId: 1, name: "Teste", status, activeSteps: {},
});

test("step events update only the matching active execution", () => {
  const first = execution("one");
  const second = execution("two");
  const started = applyRunEvent(first, { run_id: "one", kind: "step_started", automation_id: 7, step_index: 2 });
  assert.deepEqual(started.activeSteps, { 2: 7 });
  assert.strictEqual(applyRunEvent(second, { run_id: "one", kind: "step_started", automation_id: 7, step_index: 2 }), second);
  assert.deepEqual(applyRunEvent(started, { run_id: "one", kind: "step_finished", automation_id: 7, step_index: 2 }).activeSteps, {});
  const finished = execution("one", "finished");
  assert.strictEqual(applyRunEvent(finished, { run_id: "one", kind: "step_started", automation_id: 7, step_index: 2 }), finished);
});

test("terminal events clear active steps and background does not cancel stopping", () => {
  const stopping = { ...execution("one", "stopping"), activeSteps: { 0: 7 } };
  assert.equal(applyRunEvent(stopping, { run_id: "one", kind: "background", message: "" }).status, "stopping");
  const finished = applyRunEvent(stopping, { run_id: "one", kind: "stopped", message: "" });
  assert.equal(finished.status, "stopped");
  assert.deepEqual(finished.activeSteps, {});
  assert.equal(isActive(finished), false);
  assert.equal(isActive(stopping), true);
});

test("attributed output does not change the active step state", () => {
  const active = { ...execution("one"), activeSteps: { 0: 7 } };
  const output = applyRunEvent(active, { run_id: "one", kind: "stdout", message: "output", automation_id: 8, step_index: 1 });
  assert.deepEqual(output.activeSteps, { 0: 7 });
  assert.equal(output.status, "running");
});
