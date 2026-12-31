/** Red suite for router-no-stale-package: No dependency the catalog does not ship. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai")?.guardrails ?? []).find((entry) => entry.id === "router-no-stale-package");
assert.ok(rule, "rule not found: router-no-stale-package");
const FILE_LIST = undefined;
const BAD = "Covers agent scaffolding on `@rule-mcp/rule-mcp-core`.\n";
const GOOD = "Covers agent scaffolding on `rule-mcp`.\n";
const check = (code, fileName = "skills/rule-ai/SKILL.md", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("router-no-stale-package rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /package|stale|catalog/i);
});
test("router-no-stale-package accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
