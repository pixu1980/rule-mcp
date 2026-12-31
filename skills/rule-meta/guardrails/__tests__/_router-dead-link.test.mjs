/** Red suite for router-dead-link: Route links resolve to a real SKILL.md. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "router-dead-link");
assert.ok(rule, "rule not found: router-dead-link");
const FILE_LIST = ["skills/rule-meta/SKILL.md", "skills/rule-meta-astro/SKILL.md"];
const BAD = "## The set\n\n| Skill | Framework |\n| --- | --- |\n| [gone](../rule-meta-missing/SKILL.md) | Missing |\n";
const GOOD = "## The set\n\n| Skill | Framework |\n| --- | --- |\n| [astro](../rule-meta-astro/SKILL.md) | Astro |\n";
const check = (code, fileName = "skills/rule-meta/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-dead-link rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /dead link|link|SKILL/i);
});
test("router-dead-link accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
