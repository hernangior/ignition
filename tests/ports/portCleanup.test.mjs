import assert from "node:assert/strict";
import test from "node:test";
import { preparePortCleanup } from "../../src/modules/ports/domain/portCleanup.ts";

const conflict = (pid, port = 8787) => ({ pid, port, name: "server.exe", started: `${pid}`, addresses: ["127.0.0.1"] });

test("allows startup when no port is occupied", async () => {
  const ready = await preparePortCleanup(async () => [], async () => assert.fail("unexpected termination"), () => assert.fail("unexpected confirmation"));
  assert.equal(ready, true);
});

test("confirms all conflicts, terminates each process once, and rechecks before allowing startup", async () => {
  const items = [conflict(10), conflict(10, 3000), conflict(20)];
  const stopped = [];
  let checks = 0;
  const ready = await preparePortCleanup(
    async () => ++checks === 1 ? items : [],
    async (item) => { stopped.push(item.pid); },
    (found) => { assert.deepEqual(found, items); return true; },
  );
  assert.equal(ready, true);
  assert.deepEqual(stopped, [10, 20]);
  assert.equal(checks, 2);
});

test("does not terminate or start when confirmation is declined", async () => {
  let stopped = false;
  const ready = await preparePortCleanup(async () => [conflict(10)], async () => { stopped = true; }, () => false);
  assert.equal(ready, false);
  assert.equal(stopped, false);
});

test("waits for asynchronous confirmation before terminating processes", async () => {
  let resolveConfirmation;
  let stopped = false;
  const confirmation = new Promise((resolve) => { resolveConfirmation = resolve; });
  let checks = 0;
  const result = preparePortCleanup(async () => ++checks === 1 ? [conflict(10)] : [], async () => { stopped = true; }, () => confirmation);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(stopped, false);
  resolveConfirmation(false);
  assert.equal(await result, false);
  assert.equal(stopped, false);
});

test("terminates processes after asynchronous confirmation is accepted", async () => {
  let checks = 0;
  let stopped = false;
  const ready = await preparePortCleanup(async () => ++checks === 1 ? [conflict(10)] : [], async () => { stopped = true; }, async () => true);
  assert.equal(ready, true);
  assert.equal(stopped, true);
});

test("blocks inaccessible processes and newly occupied ports", async () => {
  let stopped = false;
  await assert.rejects(preparePortCleanup(async () => [{ ...conflict(10), started: null }], async () => { stopped = true; }, () => true), /inacessíveis/);
  assert.equal(stopped, false);
  let checks = 0;
  await assert.rejects(preparePortCleanup(async () => ++checks === 1 ? [conflict(10)] : [conflict(20)], async () => {}, () => true), /Ainda há processos/);
});

test("blocks changed identity and stop failures", async () => {
  let stopped = false;
  await assert.rejects(preparePortCleanup(async () => [conflict(10), { ...conflict(10, 3000), started: "different" }], async () => { stopped = true; }, () => true), /identidade/);
  assert.equal(stopped, false);
  let checks = 0;
  await assert.rejects(preparePortCleanup(async () => { checks++; return [conflict(10)]; }, async () => { throw new Error("falhou"); }, () => true), /falhou/);
  assert.equal(checks, 1);
});
