/** Red suite for eval-owner-named: Sections delegating the harness, telemetry or review process name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-evals")?.guardrails ?? []).find((entry) => entry.id === "eval-owner-named");
assert.ok(rule, "rule not found: eval-owner-named");
const check = (code, fileName = "skills/rule-ai-evals/SKILL.md") => rule.check(code, { fileName });
const BAD = "## Review harness and telemetry\n\nCollect traces and review them on a schedule.\n";
const GOOD = "## Review harness and telemetry\n\nSpans and cost are owned by rule-devops-observability; the harness points at rule-process-ai.\n";
test("eval-owner-named rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner|rule/i);
});
test("eval-owner-named accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md" }).note, /skip/i);
});
