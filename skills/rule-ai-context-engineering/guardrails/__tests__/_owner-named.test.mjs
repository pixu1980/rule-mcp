/** Red suite for context-owner-named: the handoff section delegates the artifact without naming an owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-context-engineering")?.guardrails ?? []).find((entry) => entry.id === "context-owner-named");
assert.ok(rule, "rule not found: context-owner-named");
const check = (code, fileName = "skills/rule-ai-context-engineering/SKILL.md") => rule.check(code, { fileName });
test("context-owner-named rejects the violating sample", () => {
  const report = check("## Compaction, handoff, and starting fresh\n\nWrite a handoff file before the session ends.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner|rule/i);
});
test("context-owner-named accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check("## Compaction, handoff, and starting fresh\n\nHandoff artifacts are owned by rule_tool_handoff and rule-process-ai; compaction advice stays here.\n").pass,
    true,
  );
  assert.match(rule.check("## Compaction, handoff, and starting fresh\n\nWrite a handoff file before the session ends.\n", { fileName: "README.md" }).note, /skip/i);
});
