/** Red suite for testing-owner-named: delegating sections name an owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "testing-owner-named");
assert.ok(rule, "rule not found: testing-owner-named");
const check = (code, fileName = "skills/rule-devops-testing/SKILL.md") => rule.check(code, { fileName });
test("testing-owner-named rejects a delegating section naming no owner", () => {
  const report = check("## See also\n\n- [Vitest docs](https://vitest.dev)\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner/i);
});
test("testing-owner-named accepts named owners and skips non-docs or other leaves", () => {
  assert.equal(check("## See also\n\n- [rule-devops](../rule-devops/SKILL.md)\n").pass, true);
  assert.match(check("## See also\n\n- [docs](https://vitest.dev)\n", "README.md").note, /skip/i);
  assert.match(check("## See also\n\n- [docs](https://vitest.dev)\n", "skills/rule-devops-docker/SKILL.md").note, /Testing leaf/i);
});
