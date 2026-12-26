/** Red suite for testing-thresholds-single-source: threshold numbers live in one place. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "testing-thresholds-single-source");
assert.ok(rule, "rule not found: testing-thresholds-single-source");
const check = (code, fileName = "skills/rule-devops-testing/SKILL.md") => rule.check(code, { fileName });
test("testing-thresholds-single-source rejects restated threshold blocks", () => {
  const report = check("```ts\nthresholds: { statements: 60 }\n```\n\n```ts\nthresholds: { statements: 60 }\n```\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /threshold|single|restat/i);
});
test("testing-thresholds-single-source accepts one block and skips non-docs", () => {
  assert.equal(check("```ts\nthresholds: { statements: 60 }\n```\n\nUse the same thresholds for every stack.\n").pass, true);
  assert.match(check("thresholds: 60\nthresholds: 50\n", "vitest.config.ts").note, /skip/i);
});
