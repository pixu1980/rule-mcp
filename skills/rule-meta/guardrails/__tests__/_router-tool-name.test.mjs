/** Red suite for router-tool-name: Router names a real rule tool. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "router-tool-name");
assert.ok(rule, "rule not found: router-tool-name");
const FILE_LIST = [
  "skills/rule-meta/SKILL.md",
  "skills/rule-meta-astro/SKILL.md",
  "skills/rule-meta-next/SKILL.md",
  "skills/rule-meta-nuxt/SKILL.md",
  "skills/rule-meta-remix/SKILL.md",
];
const BAD = "Use `rule_tool_made_up` to route the page.\n";
const GOOD = "Use `rule_tool_meta` to route the page.\n";
const check = (code, fileName = "skills/rule-meta/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-tool-name rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tool|registry|unknown/i);
});
test("router-tool-name accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
