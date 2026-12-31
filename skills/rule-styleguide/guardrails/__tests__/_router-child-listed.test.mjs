/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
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
const BAD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [css](../rule-styleguide-css/SKILL.md) | CSS |\n";
const GOOD =
  "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [a11y](../rule-styleguide-a11y/SKILL.md) | a11y |\n| [baseline](../rule-styleguide-baseline/SKILL.md) | baseline |\n| [comments](../rule-styleguide-comments/SKILL.md) | comments |\n| [configuration](../rule-styleguide-configuration/SKILL.md) | configuration |\n| [css](../rule-styleguide-css/SKILL.md) | css |\n| [file-tree](../rule-styleguide-file-tree/SKILL.md) | file-tree |\n| [git](../rule-styleguide-git/SKILL.md) | git |\n| [html](../rule-styleguide-html/SKILL.md) | html |\n| [i18n](../rule-styleguide-i18n/SKILL.md) | i18n |\n| [javascript](../rule-styleguide-javascript/SKILL.md) | javascript |\n| [json](../rule-styleguide-json/SKILL.md) | json |\n| [markdown](../rule-styleguide-markdown/SKILL.md) | markdown |\n| [naming](../rule-styleguide-naming/SKILL.md) | naming |\n| [typescript](../rule-styleguide-typescript/SKILL.md) | typescript |\n";
const check = (code, fileName = "skills/rule-styleguide/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
