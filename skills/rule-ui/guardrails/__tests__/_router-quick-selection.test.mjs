/** Red suite for router-quick-selection: Every table row is reachable from Quick Selection. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ui")?.guardrails ?? []).find((entry) => entry.id === "router-quick-selection");
assert.ok(rule, "rule not found: router-quick-selection");
const FILE_LIST = ["skills/rule-ui/SKILL.md", "skills/rule-ui-design-system/SKILL.md", "skills/rule-styleguide-css/SKILL.md"];
const BAD =
  "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [design-system](../rule-ui-design-system/SKILL.md) | UI design system |\n| [css](../rule-styleguide-css/SKILL.md) | CSS |\n\n## Quick Selection Guide\n\n- rule-ui-design-system\n";
const GOOD =
  "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [design-system](../rule-ui-design-system/SKILL.md) | UI design system |\n| [css](../rule-styleguide-css/SKILL.md) | CSS |\n\n## Quick Selection Guide\n\n- rule-ui-design-system\n- rule-styleguide-css\n";
const check = (code, fileName = "skills/rule-ui/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-quick-selection rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Quick Selection|reach|row/i);
});
test("router-quick-selection accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
