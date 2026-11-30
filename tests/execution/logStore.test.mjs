import { strict as assert } from "node:assert";
import { test } from "node:test";
import { LogStore } from "../../src/modules/execution/domain/logStore.ts";

test("keeps the most recent 500 lines per run and notifies only subscribers", () => {
  const store = new LogStore();
  let notifications = 0;
  const unsubscribe = store.subscribe("one", () => notifications++);
  for (let i = 0; i < 501; i++) store.append("one", { kind: "stdout", message: String(i) });
  store.append("two", { kind: "stderr", message: "other" });
  assert.equal(notifications, 501);
  assert.equal(store.get("one").length, 500);
  assert.equal(store.get("one")[0].message, "1");
  assert.equal(store.get("two")[0].message, "other");
  unsubscribe();
  store.append("one", { kind: "stdout", message: "later" });
  assert.equal(notifications, 501);
  store.remove("one");
  assert.deepEqual(store.get("one"), []);
});

test("indexes attributed output by automation and execution without mixing concurrent steps", () => {
  const store = new LogStore();
  let changes = 0;
  const unsubscribe = store.subscribeAutomation(7, () => changes++);
  store.append("one", { kind: "stdout", message: "first", automationId: 7 });
  store.append("one", { kind: "stdout", message: "other", automationId: 8 });
  store.append("one", { kind: "stderr", message: "later", automationId: 7 });
  store.append("two", { kind: "stdout", message: "second run", automationId: 7 });
  assert.deepEqual(store.getAutomationRuns(7), ["one", "two"]);
  assert.deepEqual(store.getAutomationRuns(8), ["one"]);
  assert.deepEqual(store.get("one").filter((line) => line.automationId === 7).map((line) => line.message), ["first", "later"]);
  assert.equal(changes, 2);
  store.remove("one");
  assert.deepEqual(store.getAutomationRuns(7), ["two"]);
  assert.deepEqual(store.getAutomationRuns(8), []);
  assert.equal(changes, 3);
  unsubscribe();
  store.remove("two");
  assert.deepEqual(store.getAutomationRuns(7), []);
  assert.equal(changes, 3);
});

test("clears only the selected automation and keeps collecting output while active", () => {
  const store = new LogStore();
  store.append("one", { kind: "stdout", message: "first", automationId: 7 });
  store.append("one", { kind: "stderr", message: "other", automationId: 8 });
  store.append("two", { kind: "stdout", message: "another run", automationId: 7 });
  let notifications = 0;
  const unsubscribe = store.subscribe("one", () => notifications++);
  store.clearAutomation("one", 7);
  assert.deepEqual(store.get("one").map((line) => line.message), ["other"]);
  assert.deepEqual(store.getAutomationRuns(7), ["one", "two"]);
  assert.equal(notifications, 1);
  store.append("one", { kind: "stdout", message: "new", automationId: 7 });
  assert.deepEqual(store.get("one").map((line) => line.message), ["other", "new"]);
  store.clearAutomation("one", 7);
  assert.deepEqual(store.get("one").map((line) => line.message), ["other"]);
  assert.deepEqual(store.getAutomationRuns(7), ["one", "two"]);
  assert.deepEqual(store.getAutomationRuns(8), ["one"]);
  assert.equal(store.hasAutomationOutputs("one"), true);
  assert.equal(store.hasAutomationOutputs("missing"), false);
  unsubscribe();
});

test("dismissing an output removes only that automation block and keeps the other runs", () => {
  const store = new LogStore();
  store.append("one", { kind: "stdout", message: "first", automationId: 7 });
  store.append("one", { kind: "stdout", message: "other", automationId: 8 });
  store.append("two", { kind: "stdout", message: "second", automationId: 7 });
  let changes = 0;
  const unsubscribe = store.subscribeAutomation(7, () => changes++);
  store.dismissAutomation("one", 7);
  assert.deepEqual(store.get("one").map((line) => line.message), ["other"]);
  assert.deepEqual(store.getAutomationRuns(7), ["two"]);
  assert.deepEqual(store.getAutomationRuns(8), ["one"]);
  assert.equal(store.hasAutomationOutputs("one"), true);
  assert.equal(changes, 1);
  store.dismissAutomation("one", 8);
  assert.equal(store.hasAutomationOutputs("one"), false);
  assert.deepEqual(store.getAutomationRuns(8), []);
  unsubscribe();
});
