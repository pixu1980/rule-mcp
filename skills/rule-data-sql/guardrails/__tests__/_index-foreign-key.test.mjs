/** Red suite for sql-index-foreign-key: every foreign key has an index behind it. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sql")?.guardrails ?? []).find((entry) => entry.id === "sql-index-foreign-key");
assert.ok(rule, "rule not found: sql-index-foreign-key");
const check = (code, fileName = "migrations/002_orders.sql") => rule.check(code, { fileName });
test("sql-index-foreign-key rejects a foreign key with no supporting index", () => {
  const report = check("CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id));\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /foreign key|index/i);
});
test("sql-index-foreign-key accepts an indexed foreign key and skips non-SQL", () => {
  assert.equal(check("CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT REFERENCES users(id));\nCREATE INDEX idx_orders_user_id ON orders (user_id);\n").pass, true);
  assert.match(check("CREATE TABLE o (u BIGINT REFERENCES u(id));\n", "README.md").note, /skip/i);
});
