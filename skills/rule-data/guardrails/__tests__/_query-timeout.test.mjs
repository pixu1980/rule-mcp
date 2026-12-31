/** Red suite for query-timeout: Queries carry a timeout bound. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data")?.guardrails ?? []).find((entry) => entry.id === "query-timeout");
assert.ok(rule, "rule not found: query-timeout");
const FILE_LIST = undefined;
const BAD = "const rows = await db.query(buildQuery());\n";
const GOOD = "const rows = await db.query(buildQuery(), { timeout: 5000 });\n";
const check = (code, fileName = "src/repo/users.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("query-timeout rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /timeout|deadline/i);
});
test("query-timeout accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
