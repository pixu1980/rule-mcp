/** Red suite for mysql-index-foreign-key: foreign keys have an index in the same migration. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mysql")?.guardrails ?? []).find((entry) => entry.id === "mysql-index-foreign-key");
assert.ok(rule, "rule not found: mysql-index-foreign-key");
const check = (code, fileName = "migrations/002_orders.sql") => rule.check(code, { fileName });
test("mysql-index-foreign-key rejects a foreign key with no supporting index", () => {
  const report = check("CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)) ENGINE=InnoDB;\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /foreign key|index|key/i);
});
test("mysql-index-foreign-key accepts an indexed foreign key and skips docs", () => {
  assert.equal(
    check(
      "CREATE TABLE orders (id BIGINT PRIMARY KEY, user_id BIGINT, KEY idx_orders_user (user_id), CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id)) ENGINE=InnoDB;\n",
    ).pass,
    true,
  );
  assert.match(check("CREATE TABLE orders (user_id BIGINT, FOREIGN KEY (user_id) REFERENCES users(id));\n", "README.md").note, /skip/i);
});
