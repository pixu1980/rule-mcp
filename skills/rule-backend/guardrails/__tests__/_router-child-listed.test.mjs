/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
const FILE_LIST = ["skills/rule-backend/SKILL.md", "skills/rule-backend-express/SKILL.md", "skills/rule-backend-fastify/SKILL.md"];
const BAD = "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| api | [express](../rule-backend-express/SKILL.md) |\n";
const GOOD =
  "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| express | [express](../rule-backend-express/SKILL.md) |\n| fastify | [fastify](../rule-backend-fastify/SKILL.md) |\n";
const check = (code, fileName = "skills/rule-backend/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
