/** Red suite for router-ai-floor-reachable: AI children link the floor owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai")?.guardrails ?? []).find((entry) => entry.id === "router-ai-floor-reachable");
assert.ok(rule, "rule not found: router-ai-floor-reachable");
const FILE_LIST = undefined;
const BAD = "# rule-ai-prompting\n\n## Purpose\n\nPrompting guidance with no floor link.\n";
const GOOD = "# rule-ai-prompting\n\n## See also\n\n- [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md)\n";
const check = (code, fileName = "skills/rule-ai-prompting/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-ai-floor-reachable rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /floor|owner|reachable|rule-ai-agent-architecture/i);
});
test("router-ai-floor-reachable accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
