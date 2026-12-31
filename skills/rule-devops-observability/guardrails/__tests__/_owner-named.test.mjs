/** Red suite for observability-owner-named: delegating sections name an owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "observability-owner-named");
assert.ok(rule, "rule not found: observability-owner-named");
const check = (code, fileName = "skills/rule-devops-observability/SKILL.md") => rule.check(code, { fileName });
test("observability-owner-named rejects a delegating section naming no owner", () => {
  const report = check("## See also\n\n- [OpenTelemetry docs](https://opentelemetry.io)\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner/i);
});
test("observability-owner-named accepts named owners and skips non-docs or other leaves", () => {
  assert.equal(check("## See also\n\n- [rule-ai-evals](../rule-ai-evals/SKILL.md)\n").pass, true);
  assert.match(check("## See also\n\n- [docs](https://opentelemetry.io)\n", "README.md").note, /skip/i);
  assert.match(check("## See also\n\n- [docs](https://opentelemetry.io)\n", "skills/rule-ai-evals/SKILL.md").note, /Observability leaf/i);
});
