/** Red suite for router-dead-link: Route links resolve to a real SKILL.md. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain")?.guardrails ?? []).find((entry) => entry.id === "router-dead-link");
assert.ok(rule, "rule not found: router-dead-link");
const FILE_LIST = ["skills/rule-toolchain/SKILL.md", "skills/rule-toolchain-vite/SKILL.md"];
const BAD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [gone](../rule-toolchain-missing/SKILL.md) | missing |\n";
const GOOD = "## Available Skills\n\n| Skill | Purpose |\n| --- | --- |\n| [vite](../rule-toolchain-vite/SKILL.md) | vite |\n";
const check = (code, fileName = "skills/rule-toolchain/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-dead-link rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /dead link|link|SKILL/i);
});
test("router-dead-link accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
