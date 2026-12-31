/** Red suite for test-setup-required: vitest config declares setupFiles. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "test-setup-required");
assert.ok(rule, "rule not found: test-setup-required");
const check = (code, fileName = "vitest.config.ts") => rule.check(code, { fileName });
test("test-setup-required rejects a vitest config without setupFiles", () => {
  const report = check("export default defineConfig({ test: { globals: true } });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /setupFiles|setup/i);
});
test("test-setup-required accepts setupFiles and skips non-configs", () => {
  assert.equal(check('export default defineConfig({ test: { setupFiles: ["./tests/setup.ts"] } });\n').pass, true);
  assert.match(check("export default defineConfig({});\n", "README.md").note, /skip/i);
});
