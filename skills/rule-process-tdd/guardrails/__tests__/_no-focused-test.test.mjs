/** Red suite for tdd-no-focused-test: committed .only on a test or describe block. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process-tdd")?.guardrails ?? []).find((entry) => entry.id === "tdd-no-focused-test");
assert.ok(rule, "rule not found: tdd-no-focused-test");

const check = (code, fileName = "src/total.test.ts") => rule.check(code, { fileName });

test("tdd-no-focused-test rejects a committed .only on test, it or describe", () => {
  for (const code of [
    'test.only("adds", () => { expect(add(1, 2)).toBe(3); });\n',
    'it.only("adds", () => { expect(add(1, 2)).toBe(3); });\n',
    'describe.only("math", () => { test("adds", () => { expect(add(1, 2)).toBe(3); }); });\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /only/i);
  }
});

test("tdd-no-focused-test ignores .only inside strings, comments and non-test files", () => {
  const good = [
    'test("adds", () => {\n  expect("test.only(\\"x\\")").toBe("test.only(\\"x\\")");\n});\n',
    '// test.only("adds") is a note\ntest("adds", () => { expect(add(1, 2)).toBe(3); });\n',
  ];
  for (const code of good) {
    assert.equal(check(code).pass, true, code);
  }
  assert.match(check('test.only("x", () => {});\n', "src/total.js").note, /skip/i);
});
