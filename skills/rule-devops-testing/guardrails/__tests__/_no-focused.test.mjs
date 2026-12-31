/** Red suite for test-no-focused: tests are not committed with .only. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "test-no-focused");
assert.ok(rule, "rule not found: test-no-focused");
const check = (code, fileName = "src/math.test.ts") => rule.check(code, { fileName });
test("test-no-focused rejects .only on test or describe", () => {
  for (const code of ['test.only("adds", () => {});\n', 'describe.only("math", () => {});\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /only|focus/i);
  }
});
test("test-no-focused accepts normal tests and skips non-test files", () => {
  assert.equal(check('test("adds", () => { expect(add(1, 2)).toBe(3); });\n').pass, true);
  assert.match(check('test.only("x", () => {});\n', "src/math.ts").note, /skip/i);
});
