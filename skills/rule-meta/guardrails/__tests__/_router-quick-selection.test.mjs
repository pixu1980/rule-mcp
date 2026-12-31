/** Red suite for router-quick-selection: Every table row is reachable from Quick Selection. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "router-quick-selection");
assert.ok(rule, "rule not found: router-quick-selection");
const FILE_LIST = [
  "skills/rule-meta/SKILL.md",
  "skills/rule-meta-astro/SKILL.md",
  "skills/rule-meta-next/SKILL.md",
  "skills/rule-meta-nuxt/SKILL.md",
  "skills/rule-meta-remix/SKILL.md",
];
const BAD =
  "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| astro | [astro](../rule-meta-astro/SKILL.md) |\n| next | [next](../rule-meta-next/SKILL.md) |\n\n## Quick Selection Guide\n\n- astro -> rule-meta-astro\n";
const GOOD =
  "## Route the request\n\n| Ask | Skill |\n| --- | --- |\n| astro | [astro](../rule-meta-astro/SKILL.md) |\n| next | [next](../rule-meta-next/SKILL.md) |\n\n## Quick Selection Guide\n\n- astro -> rule-meta-astro\n- next -> rule-meta-next\n";
const check = (code, fileName = "skills/rule-meta/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-quick-selection rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /Quick Selection|reach|row/i);
});
test("router-quick-selection accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
