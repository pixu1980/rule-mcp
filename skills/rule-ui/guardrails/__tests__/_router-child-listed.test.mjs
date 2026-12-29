/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ui")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
const FILE_LIST = ["skills/rule-ui/SKILL.md", "skills/rule-ui-design-system/SKILL.md", "skills/rule-styleguide-css/SKILL.md"];
const BAD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [other](../rule-ui-other/SKILL.md) | other |\n";
const GOOD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [design-system](../rule-ui-design-system/SKILL.md) | UI design system |\n";
const check = (code, fileName = "skills/rule-ui/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
