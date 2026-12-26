/** Red suite for sql-migration-reversible: migrations carry a down path and lock consideration. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sql")?.guardrails ?? []).find((entry) => entry.id === "sql-migration-reversible");
assert.ok(rule, "rule not found: sql-migration-reversible");
const check = (code, fileName = "migrations/001_add_users.sql") => rule.check(code, { fileName });
test("sql-migration-reversible rejects migration without down or lock plan", () => {
  for (const code of ["CREATE TABLE users (id BIGINT PRIMARY KEY);\n", "-- down\nDROP TABLE users;\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /down|lock/i);
  }
});
test("sql-migration-reversible accepts down and lock notes and skips non-migrations", () => {
  assert.equal(check("-- up\nCREATE TABLE users (id BIGINT);\n-- down\nDROP TABLE users;\n-- lock_timeout = 2s\n").pass, true);
  assert.match(check("CREATE TABLE x (id INT);\n", "README.md").note, /skip/i);
});
