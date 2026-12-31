/** Red suite for backend-no-cross-area-rows: Route rows stay in the backend area. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend")?.guardrails ?? []).find((entry) => entry.id === "backend-no-cross-area-rows");
assert.ok(rule, "rule not found: backend-no-cross-area-rows");
const FILE_LIST = undefined;
const BAD = "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| queries | [postgres](../rule-data-postgresql/SKILL.md) |\n";
const GOOD = "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| express | [express](../rule-backend-express/SKILL.md) |\n";
const check = (code, fileName = "skills/rule-backend/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("backend-no-cross-area-rows rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /cross-area|another area|area/i);
});
test("backend-no-cross-area-rows accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
