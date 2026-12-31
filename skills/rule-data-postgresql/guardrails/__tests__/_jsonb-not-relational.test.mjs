/** Red suite for postgresql-jsonb-not-relational: collections are tables, not JSONB. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-postgresql")?.guardrails ?? []).find((entry) => entry.id === "postgresql-jsonb-not-relational");
assert.ok(rule, "rule not found: postgresql-jsonb-not-relational");
const check = (code, fileName = "migrations/001_orders.sql") => rule.check(code, { fileName });
test("postgresql-jsonb-not-relational rejects JSONB collection columns", () => {
  for (const code of ["CREATE TABLE orders (id BIGINT PRIMARY KEY, line_items JSONB NOT NULL);\n", "CREATE TABLE users (id BIGINT PRIMARY KEY, orders JSONB NOT NULL);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /JSONB|relational|table|row/i);
  }
});
test("postgresql-jsonb-not-relational accepts metadata JSONB and skips docs", () => {
  assert.equal(check("CREATE TABLE users (id BIGINT PRIMARY KEY, metadata JSONB NOT NULL DEFAULT '{}');\n").pass, true);
  assert.match(check("CREATE TABLE orders (items JSONB);\n", "README.md").note, /skip/i);
});
