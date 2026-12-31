/** Red suite for index-on-fk: every foreign key has a supporting index. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-postgresql")?.guardrails ?? []).find((entry) => entry.id === "index-on-fk");
assert.ok(rule, "rule not found: index-on-fk");
const check = (code, fileName = "migrations/001_orders.sql") => rule.check(code, { fileName });
test("index-on-fk rejects a table-level foreign key with no index", () => {
  const report = check("CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id));\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /foreign key|index/i);
});
test("index-on-fk accepts an indexed foreign key and skips docs", () => {
  assert.equal(
    check(
      "CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id));\nCREATE INDEX idx_orders_user_id ON orders (user_id);\n",
    ).pass,
    true,
  );
  assert.match(check("CREATE TABLE orders (user_id BIGINT REFERENCES users(id));\n", "README.md").note, /skip/i);
});
