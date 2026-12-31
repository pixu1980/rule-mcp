/** Red suite for node-workers-owner-named: browser/observability sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-workers")?.guardrails ?? []).find((entry) => entry.id === "node-workers-owner-named");
assert.ok(rule, "rule not found: node-workers-owner-named");
const check = (code, fileName = "skills/rule-backend-workers/SKILL.md") => rule.check(code, { fileName });
test("node-workers-owner-named rejects browser or observability sections without an owner", () => {
  for (const code of ["### Main Thread\n\n- monitorEventLoopDelay for production observability\n", "## Browser Workers\n\nUse Web Workers for browser work.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("node-workers-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("### Main Thread\n\nObservability is owned by rule-devops-observability; browser workers by rule-frontend-workers.\n").pass, true);
  assert.match(check("### Main Thread\n\nNo owner.\n", "README.md").note, /skip/i);
});
