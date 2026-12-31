/** Red suite for testing-no-stale-skill-id: skill ids resolve to directories. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-testing")?.guardrails ?? []).find((entry) => entry.id === "testing-no-stale-skill-id");
assert.ok(rule, "rule not found: testing-no-stale-skill-id");
const fileName = "skills/rule-devops-testing/SKILL.md";
const check = (code, fileList = [fileName, "skills/rule-devops/SKILL.md"]) => rule.check(code, { fileName, fileList });
test("testing-no-stale-skill-id rejects an unknown id", () => {
  const report = check("Use rule-devops-missing for runners.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-devops-missing/);
});
test("testing-no-stale-skill-id accepts existing ids, is catalog-wide and skips without list", () => {
  assert.equal(check("Use rule-devops and rule-mcp.\n").pass, true);
  assert.match(rule.check("rule-devops-missing", { fileName }).note, /file list/i);
  assert.match(
    rule.check("Use rule-devops-missing.\n", { fileName: "skills/rule-devops/SKILL.md", fileList: ["skills/rule-devops/SKILL.md"] }).detail.join(" "),
    /rule-devops-missing/,
  );
});
