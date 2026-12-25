/** Red suite for tdd-no-assertionless-test: a test body carries at least one assertion. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-tdd")?.guardrails ?? []).find((entry) => entry.id === "tdd-no-assertionless-test");
assert.ok(rule, "rule not found: tdd-no-assertionless-test");

const check = (code, fileName = "src/total.test.ts") => rule.check(code, { fileName });

test("tdd-no-assertionless-test rejects a test body with no assertion", () => {
  for (const code of ['test("adds", () => {\n  add(1, 2);\n});\n', 'it("loads", async () => {\n  await load();\n});\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /assert/i);
  }
});

test("tdd-no-assertionless-test accepts expect, assert.rejects, toMatchSnapshot and t.assert", () => {
  for (const code of [
    'test("adds", () => {\n  expect(add(1, 2)).toBe(3);\n});\n',
    'test("rejects", async () => {\n  await assert.rejects(load(), /missing/);\n});\n',
    'test("matches", () => {\n  expect(render()).toMatchSnapshot();\n});\n',
    'test("adds", (t) => {\n  t.assert.equal(add(1, 2), 3);\n});\n',
    'test("adds", async () => {\n  await expect(load()).resolves.toBe(3);\n});\n',
  ]) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check("add(1, 2);\n", "src/total.js").note, /skip/i);
});
