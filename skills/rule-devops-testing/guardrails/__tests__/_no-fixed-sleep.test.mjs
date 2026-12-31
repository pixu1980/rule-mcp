/** Red suite for test-no-fixed-sleep: tests wait for conditions, not fixed sleeps. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "test-no-fixed-sleep");
assert.ok(rule, "rule not found: test-no-fixed-sleep");
const check = (code, fileName = "src/math.test.ts") => rule.check(code, { fileName });
test("test-no-fixed-sleep rejects fixed setTimeout sleeps in tests", () => {
  const report = check("await new Promise((resolve) => setTimeout(resolve, 1000));\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /sleep|setTimeout|fixed/i);
});
test("test-no-fixed-sleep accepts waitFor and skips non-test files", () => {
  assert.equal(check("await vi.waitFor(() => expect(ready).toBe(true));\n").pass, true);
  assert.match(check("setTimeout(resolve, 1000);\n", "src/math.ts").note, /skip/i);
});
