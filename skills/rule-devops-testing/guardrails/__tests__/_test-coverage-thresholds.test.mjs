/** Red suite for test-coverage-thresholds: backlog thresholds are positive numbers. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "test-coverage-thresholds");
assert.ok(rule, "rule not found: test-coverage-thresholds");
const check = (code, fileName = "vitest.config.ts") => rule.check(code, { fileName });
test("test-coverage-thresholds rejects zero or missing thresholds", () => {
  for (const code of ["export default defineConfig({ test: { coverage: { thresholds: { statements: 0 } } } });\n", "export default defineConfig({ test: { coverage: {} } });\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /threshold/i);
  }
});
test("test-coverage-thresholds accepts positive thresholds and skips non-configs", () => {
  assert.equal(check("export default defineConfig({ test: { coverage: { thresholds: { statements: 60, branches: 50, functions: 60, lines: 60 } } } });\n").pass, true);
  assert.match(check("thresholds: {}", "README.md").note, /skip/i);
});
