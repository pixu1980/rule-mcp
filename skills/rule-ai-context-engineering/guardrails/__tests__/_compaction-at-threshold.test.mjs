/** Red suite for context-compaction-at-threshold: the long session defines no compaction or handoff threshold. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-context-engineering")?.guardrails ?? []).find((entry) => entry.id === "context-compaction-at-threshold");
assert.ok(rule, "rule not found: context-compaction-at-threshold");
const check = (code, fileName = "src/agent/session.ts") => rule.check(code, { fileName });
test("context-compaction-at-threshold rejects the violating sample", () => {
  const report = check('const session = { maxSteps: 50, model: "gpt" };\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /compact|handoff|threshold|session/i);
});
test("context-compaction-at-threshold accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('const session = { maxSteps: 50, model: "gpt", contextLimit: 100000, compactAt: 0.8 };\n').pass, true);
  assert.match(rule.check('const session = { maxSteps: 50, model: "gpt" };\n', { fileName: "README.md" }).note, /skip/i);
});
