import { strict as assert } from "node:assert";
import { test } from "node:test";
import { applyRunEvent, canCloseOutput, isActive } from "../../src/modules/execution/domain/execution.ts";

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

test("an output closes only after its process leaves the active steps", () => {
  const starting = execution("one", "starting");
  assert.equal(canCloseOutput(starting, 7), false);
  const running = { ...execution("one"), activeSteps: { 0: 7, 1: 8 } };
  assert.equal(canCloseOutput(running, 7), false);
  assert.equal(canCloseOutput(running, 9), true);
  const stepDone = { ...running, activeSteps: { 1: 8 } };
  assert.equal(canCloseOutput(stepDone, 7), true);
  assert.equal(canCloseOutput(stepDone, 8), false);
  assert.equal(canCloseOutput({ ...execution("one", "finished"), activeSteps: {} }, 7), true);
  assert.equal(canCloseOutput({ ...execution("one", "stopping"), activeSteps: { 0: 7 } }, 7), false);
});

test("attributed output does not change the active step state", () => {
  const active = { ...execution("one"), activeSteps: { 0: 7 } };
  const output = applyRunEvent(active, { run_id: "one", kind: "stdout", message: "output", automation_id: 8, step_index: 1 });
  assert.deepEqual(output.activeSteps, { 0: 7 });
  assert.equal(output.status, "running");
});
