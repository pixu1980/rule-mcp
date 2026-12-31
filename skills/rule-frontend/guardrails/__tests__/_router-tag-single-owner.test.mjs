/** Red suite for router-tag-single-owner: Subject tags have a single owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "router-tag-single-owner");
assert.ok(rule, "rule not found: router-tag-single-owner");
const FILE_LIST = [
  "skills/rule-frontend/SKILL.md",
  "skills/rule-frontend-angular/SKILL.md",
  "skills/rule-frontend-react/SKILL.md",
  "skills/rule-frontend-solidjs/SKILL.md",
  "skills/rule-frontend-svelte/SKILL.md",
  "skills/rule-frontend-vue/SKILL.md",
  "skills/rule-frontend-workers/SKILL.md",
];
const BAD = "---\nname: rule-frontend\ntags:\n  - frontend\n  - ui\n  - react\n  - vue\n  - index\n---\n\n# rule-frontend\n";
const GOOD = "---\nname: rule-frontend\ntags:\n  - frontend\n  - ui\n  - index\n---\n\n# rule-frontend\n";
const check = (code, fileName = "skills/rule-frontend/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-tag-single-owner rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tag|owner|claim/i);
});
test("router-tag-single-owner accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
