/** Red suite for db-least-privilege: Runtime connections use a least-privilege role. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data")?.guardrails ?? []).find((entry) => entry.id === "db-least-privilege");
assert.ok(rule, "rule not found: db-least-privilege");
const FILE_LIST = undefined;
const BAD = 'const pool = new Pool({ user: "postgres", database: "app" });\n';
const GOOD = 'const pool = new Pool({ user: "app_rw", database: "app" });\n';
const check = (code, fileName = "src/db/pool.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("db-least-privilege rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /least privilege|role|privileg/i);
});
test("db-least-privilege accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
