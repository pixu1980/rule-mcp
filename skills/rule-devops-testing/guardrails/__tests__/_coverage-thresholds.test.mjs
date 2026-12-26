/** Red suite for testing-coverage-thresholds: vitest.config declares a thresholds block. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "testing-coverage-thresholds");
assert.ok(rule, "rule not found: testing-coverage-thresholds");
const check = (code, fileName = "vitest.config.ts") => rule.check(code, { fileName });
test("testing-coverage-thresholds rejects a vitest config with no thresholds", () => {
  const report = check('export default defineConfig({ test: { coverage: { provider: "v8" } } });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /threshold/i);
});
test("testing-coverage-thresholds accepts thresholds and skips other files", () => {
  assert.equal(check("export default defineConfig({ test: { coverage: { thresholds: { statements: 60 } } } });\n").pass, true);
  assert.match(check("export default defineConfig({});\n", "README.md").note, /skip/i);
});
