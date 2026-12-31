/** Red suite for preview-owner-named: delegating sections name an owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-owner-named");
assert.ok(rule, "rule not found: preview-owner-named");
const check = (code, fileName = "skills/rule-devops-deploy-preview/SKILL.md") => rule.check(code, { fileName });
test("preview-owner-named rejects a delegating section naming no owner", () => {
  const report = check("## See also\n\n- [GitLab docs](https://docs.gitlab.com)\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /owner/i);
});
test("preview-owner-named accepts named owners and skips non-docs or other leaves", () => {
  assert.equal(check("## See also\n\n- [rule-devops-docker](../rule-devops-docker/SKILL.md)\n").pass, true);
  assert.match(check("## See also\n\n- [docs](https://docs.gitlab.com)\n", "README.md").note, /skip/i);
  assert.match(check("## See also\n\n- [docs](https://docs.gitlab.com)\n", "skills/rule-devops-docker/SKILL.md").note, /Deploy-preview leaf/i);
});
