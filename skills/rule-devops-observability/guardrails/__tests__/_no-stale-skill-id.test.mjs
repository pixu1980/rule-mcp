/** Red suite for observability-no-stale-skill-id: skill ids resolve to directories. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "observability-no-stale-skill-id");
assert.ok(rule, "rule not found: observability-no-stale-skill-id");
const fileName = "skills/rule-devops-observability/SKILL.md";
const check = (code, fileList = [fileName, "skills/rule-ai-evals/SKILL.md"]) => rule.check(code, { fileName, fileList });
test("observability-no-stale-skill-id rejects an unknown id", () => {
  const report = check("Use rule-ai-missing for evaluation harnesses.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-ai-missing/);
});
test("observability-no-stale-skill-id accepts existing ids, is catalog-wide and skips without list", () => {
  assert.equal(check("Use rule-ai-evals and rule-mcp.\n").pass, true);
  assert.match(rule.check("rule-ai-missing", { fileName }).note, /file list/i);
  assert.match(
    rule.check("Use rule-ai-missing.\n", { fileName: "skills/rule-ai-evals/SKILL.md", fileList: ["skills/rule-ai-evals/SKILL.md"] }).detail.join(" "),
    /rule-ai-missing/,
  );
});
