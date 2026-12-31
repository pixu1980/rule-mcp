/** Red suite for migration-down: Migrations carry a down or rollback path. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data")?.guardrails ?? []).find((entry) => entry.id === "migration-down");
assert.ok(rule, "rule not found: migration-down");
const FILE_LIST = undefined;
const BAD = 'export async function up(db) {\n  await db.query("ALTER TABLE users ADD COLUMN age int");\n}\n';
const GOOD =
  'export async function up(db) {\n  await db.query("ALTER TABLE users ADD COLUMN age int");\n}\nexport async function down(db) {\n  await db.query("ALTER TABLE users DROP COLUMN age");\n}\n';
const check = (code, fileName = "migrations/001-add-age.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("migration-down rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /down|rollback|reversible/i);
});
test("migration-down accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
