/** Red suite for router-quick-selection: Every table row is reachable from Quick Selection. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-platform")?.guardrails ?? []).find((entry) => entry.id === "router-quick-selection");
assert.ok(rule, "rule not found: router-quick-selection");
const FILE_LIST = [
  "skills/rule-platform/SKILL.md",
  "skills/rule-platform-auth/SKILL.md",
  "skills/rule-platform-desktop/SKILL.md",
  "skills/rule-platform-library/SKILL.md",
  "skills/rule-platform-mobile/SKILL.md",
  "skills/rule-platform-web/SKILL.md",
];
const BAD =
  "## Available Skills\n\n| Skill | Platform |\n| --- | --- |\n| [auth](../rule-platform-auth/SKILL.md) | Auth |\n| [desktop](../rule-platform-desktop/SKILL.md) | Desktop |\n\n## Quick Selection Guide\n\n- auth -> rule-platform-auth\n";
const GOOD =
  "## Available Skills\n\n| Skill | Platform |\n| --- | --- |\n| [auth](../rule-platform-auth/SKILL.md) | Auth |\n| [desktop](../rule-platform-desktop/SKILL.md) | Desktop |\n\n## Quick Selection Guide\n\n- auth -> rule-platform-auth\n- desktop -> rule-platform-desktop\n";
const check = (code, fileName = "skills/rule-platform/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-quick-selection rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Quick Selection|reach|row/i);
});
test("router-quick-selection accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
