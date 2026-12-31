/** Red suite for preview-listed-in-area: rule-devops table lists the preview leaf. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-deploy-preview")?.guardrails ?? []).find((entry) => entry.id === "preview-listed-in-area");
assert.ok(rule, "rule not found: preview-listed-in-area");
const fileName = "skills/rule-devops/SKILL.md";
const check = (code, extra = {}) => rule.check(code, { fileName, ...extra });
test("preview-listed-in-area rejects an area table without the preview row", () => {
  const report = check("| [rule-devops-docker](../rule-devops-docker/SKILL.md) | Docker |\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-devops-deploy-preview/);
});
test("preview-listed-in-area accepts the row and skips non-area files", () => {
  assert.equal(check("| [rule-devops-deploy-preview](../rule-devops-deploy-preview/SKILL.md) | Preview |\n").pass, true);
  assert.match(rule.check("no row", { fileName: "README.md" }).note, /skip/i);
});
