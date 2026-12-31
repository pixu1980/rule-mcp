/** Red suite for ai-prompt-output-reviewed: Generated output is reviewed before it lands. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-prompting")?.guardrails ?? []).find((entry) => entry.id === "ai-prompt-output-reviewed");
assert.ok(rule, "rule not found: ai-prompt-output-reviewed");
const check = (code, fileName = "src/agent/merge.ts") => rule.check(code, { fileName });
const BAD = 'const config = { autoMerge: true, generatedCode: "patch" };\n';
const GOOD = 'const config = { autoMerge: false, review: "human review before merge", guardrails: true };\n';
test("ai-prompt-output-reviewed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /review|merge|human/i);
});
test("ai-prompt-output-reviewed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md" }).note, /skip/i);
});
