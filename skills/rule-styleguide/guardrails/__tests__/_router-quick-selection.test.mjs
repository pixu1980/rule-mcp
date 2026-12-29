/** Red suite for router-quick-selection: Every table row is reachable from Quick Selection. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide")?.guardrails ?? []).find((entry) => entry.id === "router-quick-selection");
assert.ok(rule, "rule not found: router-quick-selection");
const FILE_LIST = [
  "skills/rule-styleguide/SKILL.md",
  "skills/rule-styleguide-a11y/SKILL.md",
  "skills/rule-styleguide-baseline/SKILL.md",
  "skills/rule-styleguide-comments/SKILL.md",
  "skills/rule-styleguide-configuration/SKILL.md",
  "skills/rule-styleguide-css/SKILL.md",
  "skills/rule-styleguide-file-tree/SKILL.md",
  "skills/rule-styleguide-git/SKILL.md",
  "skills/rule-styleguide-html/SKILL.md",
  "skills/rule-styleguide-i18n/SKILL.md",
  "skills/rule-styleguide-javascript/SKILL.md",
  "skills/rule-styleguide-json/SKILL.md",
  "skills/rule-styleguide-markdown/SKILL.md",
  "skills/rule-styleguide-naming/SKILL.md",
  "skills/rule-styleguide-typescript/SKILL.md",
];
const BAD =
  "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [css](../rule-styleguide-css/SKILL.md) | CSS |\n| [html](../rule-styleguide-html/SKILL.md) | HTML |\n\n## Quick Selection Guide\n\n- rule-styleguide-css\n";
const GOOD =
  "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [css](../rule-styleguide-css/SKILL.md) | CSS |\n| [html](../rule-styleguide-html/SKILL.md) | HTML |\n\n## Quick Selection Guide\n\n- rule-styleguide-css\n- rule-styleguide-html\n";
const check = (code, fileName = "skills/rule-styleguide/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-quick-selection rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Quick Selection|reach|row/i);
});
test("router-quick-selection accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
