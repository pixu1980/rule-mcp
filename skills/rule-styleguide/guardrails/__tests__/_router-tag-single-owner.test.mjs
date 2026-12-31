/** Red suite for router-tag-single-owner: Subject tags have a single owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-styleguide")?.guardrails ?? []).find((entry) => entry.id === "router-tag-single-owner");
assert.ok(rule, "rule not found: router-tag-single-owner");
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
const BAD = "---\nname: rule-styleguide\ntags:\n  - styleguide\n  - html\n  - css\n  - index\n---\n\n# rule-styleguide\n";
const GOOD = "---\nname: rule-styleguide\ntags:\n  - index\n  - best-practices\n  - guidelines\n---\n\n# rule-styleguide\n";
const check = (code, fileName = "skills/rule-styleguide/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-tag-single-owner rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tag|owner|claim/i);
});
test("router-tag-single-owner accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
