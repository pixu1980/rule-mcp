/** Red suite for ai-eval-presence: the AI feature has no eval test in the repository. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-eval-presence");
assert.ok(rule, "rule not found: ai-eval-presence");
const check = (code, fileList = ["src/ai/summary.ts"]) => rule.check(code, { fileName: "src/ai/summary.ts", fileList });
test("ai-eval-presence rejects the violating sample", () => {
  const report = check("const response = await model.generate({ prompt });\nreturn response.text;\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /eval|golden|rubric|dataset/i);
});
test("ai-eval-presence accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const response = await model.generate({ prompt });\nreturn response.text;\n", ["src/ai/summary.ts", "tests/evals/summary.eval.test.ts"]).pass, true);
  assert.match(rule.check("const response = await model.generate({ prompt });\nreturn response.text;\n", { fileName: "README.md" }).note, /skip/i);
});
