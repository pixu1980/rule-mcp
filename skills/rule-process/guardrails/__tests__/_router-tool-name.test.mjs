/** Red suite for router-tool-name: Tool names resolve and placeholder is tolerated. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-process")?.guardrails ?? []).find((entry) => entry.id === "router-tool-name");
assert.ok(rule, "rule not found: router-tool-name");
const FILE_LIST = undefined;
const BAD = "Use `rule_tool_made_up` to check the router.\n";
const GOOD = "Use `rule_tool_check` or run `rule_tool_<skill>` mode=check to verify.\n";
const check = (code, fileName = "skills/rule-process/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS, toolNames: [] });
test("router-tool-name rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tool|registry|unknown/i);
});
test("router-tool-name accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS, toolNames: [] }).note, /skip/i);
});

test("router-tool-name reads injected context.toolNames and tolerates the placeholder", () => {
  const toolNames = ["rule_tool_check"];
  assert.equal(
    rule.check("Use `rule_tool_check` or `rule_tool_<skill>` mode=check.", { fileName: "skills/rule-process/SKILL.md", helpers: GUARDRAIL_HELPERS, toolNames }).pass,
    true,
  );
  assert.equal(rule.check("Use `rule_tool_injected` here.", { fileName: "skills/rule-process/SKILL.md", helpers: GUARDRAIL_HELPERS, toolNames }).pass, false);
});
