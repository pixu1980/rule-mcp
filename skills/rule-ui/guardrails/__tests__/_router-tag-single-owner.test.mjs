/** Red suite for router-tag-single-owner: Subject tags have a single owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ui")?.guardrails ?? []).find((entry) => entry.id === "router-tag-single-owner");
assert.ok(rule, "rule not found: router-tag-single-owner");
const FILE_LIST = ["skills/rule-ui/SKILL.md", "skills/rule-ui-design-system/SKILL.md", "skills/rule-styleguide-css/SKILL.md"];
const BAD = "---\nname: rule-ui\ntags:\n  - ui\n  - frontend\n  - design-system\n  - accessibility\n  - components\n  - interaction-design\n---\n\n# rule-ui\n";
const GOOD = "---\nname: rule-ui\ntags:\n  - interaction-design\n---\n\n# rule-ui\n";
const check = (code, fileName = "skills/rule-ui/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-tag-single-owner rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tag|owner|claim/i);
});
test("router-tag-single-owner accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
