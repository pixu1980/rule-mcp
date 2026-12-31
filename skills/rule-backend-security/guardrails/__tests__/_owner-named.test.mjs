/** Red suite for security-owner-named: the strategy section does not point at rule-platform-auth. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "security-owner-named");
assert.ok(rule, "rule not found: security-owner-named");
const check = (code, fileName = "skills/rule-backend-security/SKILL.md") => rule.check(code, { fileName });
test("security-owner-named rejects the violating sample", () => {
  const report = check("## Choosing a credential and API keys\n\nUse JWTs or opaque sessions.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner|rule/i);
});
test("security-owner-named accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("## Choosing a credential and API keys\n\nStrategy choice is owned by rule-platform-auth; this leaf keeps the lifecycle.\n").pass, true);
  assert.match(check("## Choosing a credential and API keys\n\nUse JWTs or opaque sessions.\n", "README.md").note, /skip/i);
});
