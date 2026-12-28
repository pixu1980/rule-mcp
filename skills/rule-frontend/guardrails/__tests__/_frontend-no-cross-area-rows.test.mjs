/** Red suite for frontend-no-cross-area-rows: Rows stay in the frontend area. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend")?.guardrails ?? []).find((entry) => entry.id === "frontend-no-cross-area-rows");
assert.ok(rule, "rule not found: frontend-no-cross-area-rows");
const FILE_LIST = undefined;
const BAD = "## Meta-Frameworks\n\n| Skill | Based On |\n| --- | --- |\n| [rule-meta-next](../rule-meta-next/SKILL.md) | Next.js |\n";
const GOOD = "## UI Frameworks\n\n| Skill | Framework |\n| --- | --- |\n| [rule-frontend-react](../rule-frontend-react/SKILL.md) | React |\n";
const check = (code, fileName = "skills/rule-frontend/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("frontend-no-cross-area-rows rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /cross-area|another area|area|meta/i);
});
test("frontend-no-cross-area-rows accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
