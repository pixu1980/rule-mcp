/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
const FILE_LIST = ["skills/rule-ai/SKILL.md", "skills/rule-ai-evals/SKILL.md", "skills/rule-ai-prompting/SKILL.md"];
const BAD = "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| ship it? | [evals](../rule-ai-evals/SKILL.md) |\n";
const GOOD =
  "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| ship it? | [evals](../rule-ai-evals/SKILL.md) |\n| prompt? | [prompting](../rule-ai-prompting/SKILL.md) |\n";
const check = (code, fileName = "skills/rule-ai/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
