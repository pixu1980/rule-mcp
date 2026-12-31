/** Red suite for no-select-star: Generic query-builder code names its columns. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data")?.guardrails ?? []).find((entry) => entry.id === "no-select-star");
assert.ok(rule, "rule not found: no-select-star");
const FILE_LIST = undefined;
const BAD = 'const rows = await db.select("*").from("users");\n';
const GOOD = 'const rows = await db.select("id", "email").from("users");\n';
const check = (code, fileName = "src/repo/users.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("no-select-star rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /select|star|column/i);
});
test("no-select-star accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
