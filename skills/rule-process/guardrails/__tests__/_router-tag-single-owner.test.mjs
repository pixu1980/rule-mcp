/** Red suite for router-tag-single-owner: Subject tags have a single owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process")?.guardrails ?? []).find((entry) => entry.id === "router-tag-single-owner");
assert.ok(rule, "rule not found: router-tag-single-owner");
const FILE_LIST = [
  "skills/rule-process/SKILL.md",
  "skills/rule-process-adr/SKILL.md",
  "skills/rule-process-ai/SKILL.md",
  "skills/rule-process-cargo-release/SKILL.md",
  "skills/rule-process-changelog/SKILL.md",
  "skills/rule-process-code-review/SKILL.md",
  "skills/rule-process-npm-release/SKILL.md",
  "skills/rule-process-readme/SKILL.md",
  "skills/rule-process-tdd/SKILL.md",
  "skills/rule-process-uv-release/SKILL.md",
  "skills/rule-method/SKILL.md",
];
const BAD = "---\nname: rule-process\ntags:\n  - process\n  - methodology\n  - adr\n  - index\n---\n\n# rule-process\n";
const GOOD = "---\nname: rule-process\ntags:\n  - workflow\n  - handoff\n  - compress\n  - index\n---\n\n# rule-process\n";
const check = (code, fileName = "skills/rule-process/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS, toolNames: [] });
test("router-tag-single-owner rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tag|owner|claim/i);
});
test("router-tag-single-owner accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS, toolNames: [] }).note, /skip/i);
});
