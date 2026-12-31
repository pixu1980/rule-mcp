/** Red suite for preview-no-stale-skill-id: skill ids resolve to directories. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-no-stale-skill-id");
assert.ok(rule, "rule not found: preview-no-stale-skill-id");
const fileName = "skills/rule-devops-deploy-preview/SKILL.md";
const check = (code, fileList = [fileName, "skills/rule-devops/SKILL.md", "skills/rule-devops-docker/SKILL.md"]) => rule.check(code, { fileName, fileList });
test("preview-no-stale-skill-id rejects an unknown id", () => {
  const report = check("Use rule-devops-missing for the preview.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-devops-missing/);
});
test("preview-no-stale-skill-id accepts existing ids, is catalog-wide and skips without list", () => {
  assert.equal(check("Use rule-devops-docker and rule-mcp.\n").pass, true);
  assert.match(rule.check("rule-devops-missing", { fileName }).note, /file list/i);
  assert.match(
    rule.check("Use rule-devops-missing.\n", { fileName: "skills/rule-devops-docker/SKILL.md", fileList: ["skills/rule-devops-docker/SKILL.md"] }).detail.join(" "),
    /rule-devops-missing/,
  );
});
