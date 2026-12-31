/** Red suite for postgresql-no-serial: identity replaces serial/bigserial. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-postgresql")?.guardrails ?? []).find((entry) => entry.id === "postgresql-no-serial");
assert.ok(rule, "rule not found: postgresql-no-serial");
const check = (code, fileName = "migrations/001_users.sql") => rule.check(code, { fileName });
test("postgresql-no-serial rejects serial and bigserial columns", () => {
  for (const code of ["CREATE TABLE users (id BIGSERIAL PRIMARY KEY, email TEXT);\n", "CREATE TABLE users (id SERIAL PRIMARY KEY, email TEXT);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /serial|identity/i);
  }
});
test("postgresql-no-serial accepts identity and skips docs", () => {
  assert.equal(check("CREATE TABLE users (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email TEXT);\n").pass, true);
  assert.match(check("CREATE TABLE users (id SERIAL);\n", "README.md").note, /skip/i);
});
