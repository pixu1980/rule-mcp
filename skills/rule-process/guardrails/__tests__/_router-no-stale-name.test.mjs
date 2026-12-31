/** Red suite for router-no-stale-name: No reference to a skill that no longer exists. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process")?.guardrails ?? []).find((entry) => entry.id === "router-no-stale-name");
assert.ok(rule, "rule not found: router-no-stale-name");
const FILE_LIST = ["skills/rule-process/SKILL.md", "skills/rule-process-tdd/SKILL.md"];
const BAD = "See rule-old-thing for process routing.\n";
const GOOD = "See rule-process-tdd for process routing.\n";
const check = (code, fileName = "skills/rule-process/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS, toolNames: [] });
test("router-no-stale-name rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /stale|removed|name/i);
});
test("router-no-stale-name accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS, toolNames: [] }).note, /skip/i);
});
