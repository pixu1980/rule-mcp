/** Red suite for agent-owner-named: the browser-agent section delegates without naming an owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "agent-owner-named");
assert.ok(rule, "rule not found: agent-owner-named");
const check = (code, fileName = "skills/rule-ai-agent-architecture/SKILL.md") => rule.check(code, { fileName });
test("agent-owner-named rejects the violating sample", () => {
  const report = check("## Agents in the browser\n\nExpose page capabilities as tools.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner|rule/i);
});
test("agent-owner-named accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("## Agents in the browser\n\nDelivery contract is owned by rule-platform-web; telemetry by rule-devops-observability.\n").pass, true);
  assert.match(rule.check("## Agents in the browser\n\nExpose page capabilities as tools.\n", { fileName: "README.md" }).note, /skip/i);
});
