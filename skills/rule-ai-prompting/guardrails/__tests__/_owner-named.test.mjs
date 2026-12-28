/** Red suite for ai-prompt-owner-named: Sections delegating context, evals or lifecycle name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-prompting")?.guardrails ?? []).find((entry) => entry.id === "ai-prompt-owner-named");
assert.ok(rule, "rule not found: ai-prompt-owner-named");
const check = (code, fileName = "skills/rule-ai-prompting/SKILL.md") => rule.check(code, { fileName });
const BAD = "## When to stop prompting\n\nStop after three tries and read the code.\n";
const GOOD = "## When to stop prompting\n\nStop after three tries; the lifecycle is owned by rule-process-ai.\n";
test("ai-prompt-owner-named rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner|rule/i);
});
test("ai-prompt-owner-named accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md" }).note, /skip/i);
});
