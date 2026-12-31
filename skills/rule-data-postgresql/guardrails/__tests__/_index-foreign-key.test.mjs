/** Red suite for postgresql-index-foreign-key: inline references have an index. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-postgresql")?.guardrails ?? []).find((entry) => entry.id === "postgresql-index-foreign-key");
assert.ok(rule, "rule not found: postgresql-index-foreign-key");
const check = (code, fileName = "migrations/001_orders.sql") => rule.check(code, { fileName });
test("postgresql-index-foreign-key rejects an inline reference with no index", () => {
  const report = check("CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id));\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /foreign key|index|reference/i);
});
test("postgresql-index-foreign-key accepts an indexed reference and skips docs", () => {
  assert.equal(check("CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id));\nCREATE INDEX idx_orders_user_id ON orders (user_id);\n").pass, true);
  assert.match(check("CREATE TABLE orders (user_id BIGINT REFERENCES users(id));\n", "README.md").note, /skip/i);
});
