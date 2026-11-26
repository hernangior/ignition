import { strict as assert } from "node:assert";
import { test } from "node:test";
import { parsePorts } from "../../src/modules/catalog/domain/forms.ts";

test("parses empty and valid port lists", () => {
  assert.deepEqual(parsePorts("  "), []);
  assert.deepEqual(parsePorts("1, 3000, 65535"), [1, 3000, 65535]);
});

test("rejects malformed or out-of-range ports", () => {
  for (const ports of ["0", "65536", "1,", "-1", "1.5", "abc"]) {
    assert.throws(() => parsePorts(ports), /portas TCP/);
  }
});
