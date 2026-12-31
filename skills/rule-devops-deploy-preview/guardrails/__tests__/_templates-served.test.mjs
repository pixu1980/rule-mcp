/** Red suite for preview-templates-served: templates under references/ or declared. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-templates-served");
assert.ok(rule, "rule not found: preview-templates-served");
const fileName = "skills/rule-devops-deploy-preview/SKILL.md";
const check = (code, fileList) => rule.check(code, { fileName, fileList });
test("preview-templates-served rejects unserved undeclared templates", () => {
  const report = check("## Templates\n\nNo file named.\n", [fileName, "skills/rule-devops-deploy-preview/assets/templates/review-app.yaml"]);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /review-app\.yaml/);
});
test("preview-templates-served accepts served or declared templates and skips without a list", () => {
  assert.equal(
    check("## Templates\n\nSee references/templates/review-app.yaml.\n", [fileName, "skills/rule-devops-deploy-preview/references/templates/review-app.yaml"]).pass,
    true,
  );
  assert.equal(check("## Templates\n\nCopy review-app.yaml.\n", [fileName, "skills/rule-devops-deploy-preview/assets/templates/review-app.yaml"]).pass, true);
  assert.match(rule.check("## Templates\n", { fileName }).note, /file list/i);
});
