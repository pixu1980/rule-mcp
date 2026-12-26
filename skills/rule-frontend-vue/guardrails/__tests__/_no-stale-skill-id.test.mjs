/** Red suite for vue-no-stale-skill-id: skill ids name existing directories. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-vue")?.guardrails ?? []).find((entry) => entry.id === "vue-no-stale-skill-id");
assert.ok(rule, "rule not found: vue-no-stale-skill-id");

const fileName = "skills/rule-frontend-vue/SKILL.md";
const check = (code, fileList = [fileName, "skills/rule-frontend-vue/SKILL.md", "skills/rule-styleguide-css/SKILL.md"]) => rule.check(code, { fileName, fileList });

test("vue-no-stale-skill-id rejects an id with no directory", () => {
  const report = check("Use rule-frontend-missing for the component model.\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rule-frontend-missing/);
});

test("vue-no-stale-skill-id accepts existing ids, is catalog-wide and skips without list", () => {
  assert.equal(check("Use rule-styleguide-css and rule-mcp.\n").pass, true);
  assert.match(rule.check("rule-frontend-missing", { fileName }).note, /file list/i);
  assert.match(
    rule.check("Use rule-frontend-missing.\n", { fileName: "skills/rule-frontend-react/SKILL.md", fileList: ["skills/rule-frontend-react/SKILL.md"] }).detail.join(" "),
    /rule-frontend-missing/,
  );
});
