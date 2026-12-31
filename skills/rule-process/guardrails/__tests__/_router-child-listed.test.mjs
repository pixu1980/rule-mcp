/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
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
const BAD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [rule-process-ai](../rule-process-ai/SKILL.md) | AI lifecycle |\n";
const GOOD =
  "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [rule-process-ai](../rule-process-ai/SKILL.md) | AI lifecycle |\n| [rule-process-adr](../rule-process-adr/SKILL.md) | ADRs |\n| [rule-process-code-review](../rule-process-code-review/SKILL.md) | Code review |\n| [rule-process-tdd](../rule-process-tdd/SKILL.md) | TDD |\n| [rule-process-changelog](../rule-process-changelog/SKILL.md) | Changelog |\n| [rule-process-npm-release](../rule-process-npm-release/SKILL.md) | npm release |\n| [rule-process-uv-release](../rule-process-uv-release/SKILL.md) | Python release |\n| [rule-process-cargo-release](../rule-process-cargo-release/SKILL.md) | Rust release |\n| [rule-process-readme](../rule-process-readme/SKILL.md) | README |\n";
const check = (code, fileName = "skills/rule-process/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS, toolNames: [] });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS, toolNames: [] }).note, /skip/i);
});
