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
