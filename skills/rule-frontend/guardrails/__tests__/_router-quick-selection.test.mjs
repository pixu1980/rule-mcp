/** Red suite for router-quick-selection: Every table row is reachable from Quick Selection. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "router-quick-selection");
assert.ok(rule, "rule not found: router-quick-selection");
const FILE_LIST = [
  "skills/rule-frontend/SKILL.md",
  "skills/rule-frontend-angular/SKILL.md",
  "skills/rule-frontend-react/SKILL.md",
  "skills/rule-frontend-solidjs/SKILL.md",
  "skills/rule-frontend-svelte/SKILL.md",
  "skills/rule-frontend-vue/SKILL.md",
  "skills/rule-frontend-workers/SKILL.md",
];
const BAD =
  "## UI Frameworks\n\n| Skill | Framework |\n| --- | --- |\n| [react](../rule-frontend-react/SKILL.md) | React |\n| [vue](../rule-frontend-vue/SKILL.md) | Vue |\n\n## Quick Selection Guide\n\n- react -> rule-frontend-react\n";
const GOOD =
  "## UI Frameworks\n\n| Skill | Framework |\n| --- | --- |\n| [react](../rule-frontend-react/SKILL.md) | React |\n| [vue](../rule-frontend-vue/SKILL.md) | Vue |\n\n## Quick Selection Guide\n\n- react -> rule-frontend-react\n- vue -> rule-frontend-vue\n";
const check = (code, fileName = "skills/rule-frontend/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-quick-selection rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Quick Selection|reach|row/i);
});
test("router-quick-selection accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
