/** Red suite for router-child-listed: Every child of the area has a table row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "router-child-listed");
assert.ok(rule, "rule not found: router-child-listed");
const FILE_LIST = [
  "skills/rule-meta/SKILL.md",
  "skills/rule-meta-astro/SKILL.md",
  "skills/rule-meta-next/SKILL.md",
  "skills/rule-meta-nuxt/SKILL.md",
  "skills/rule-meta-remix/SKILL.md",
];
const BAD = "## The set\n\n| Skill | Framework |\n| --- | --- |\n| [astro](../rule-meta-astro/SKILL.md) | Astro |\n";
const GOOD =
  "## The set\n\n| Skill | Framework |\n| --- | --- |\n| [rule-meta-astro](../rule-meta-astro/SKILL.md) | Astro |\n| [rule-meta-next](../rule-meta-next/SKILL.md) | Next.js |\n| [rule-meta-nuxt](../rule-meta-nuxt/SKILL.md) | Nuxt |\n| [rule-meta-remix](../rule-meta-remix/SKILL.md) | Remix |\n";
const check = (code, fileName = "skills/rule-meta/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-child-listed rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /child|row|listed/i);
});
test("router-child-listed accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
