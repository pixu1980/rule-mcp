/** Red suite for context-budget-stated: the delegation decision names no window or token budget. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-context-engineering")?.guardrails ?? []).find((entry) => entry.id === "context-budget-stated");
assert.ok(rule, "rule not found: context-budget-stated");
const check = (code, fileName = "src/agent/config.ts") => rule.check(code, { fileName });
test("context-budget-stated rejects the violating sample", () => {
  const report = check('const delegation = { level: "autonomy", goal: "refactor module" };\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /budget|window|token/i);
});
test("context-budget-stated accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('const delegation = { level: "autonomy", goal: "refactor module", tokenBudget: 40000, contextWindow: "120k" };\n').pass, true);
  assert.match(rule.check('const delegation = { level: "autonomy", goal: "refactor module" };\n', { fileName: "README.md" }).note, /skip/i);
});
