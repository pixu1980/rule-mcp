/** Red suite for router-dead-link: Route links resolve to a real SKILL.md. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process")?.guardrails ?? []).find((entry) => entry.id === "router-dead-link");
assert.ok(rule, "rule not found: router-dead-link");
const FILE_LIST = ["skills/rule-process/SKILL.md", "skills/rule-process-tdd/SKILL.md"];
const BAD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [gone](../rule-process-missing/SKILL.md) | missing |\n";
const GOOD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [tdd](../rule-process-tdd/SKILL.md) | TDD |\n";
const check = (code, fileName = "skills/rule-process/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS, toolNames: [] });
test("router-dead-link rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /dead link|link|SKILL/i);
});
test("router-dead-link accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS, toolNames: [] }).note, /skip/i);
});
