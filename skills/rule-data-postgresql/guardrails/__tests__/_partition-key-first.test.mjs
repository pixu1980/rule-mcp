/** Red suite for postgresql-partition-key-first: partition key exists before first row. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-postgresql")?.guardrails ?? []).find((entry) => entry.id === "postgresql-partition-key-first");
assert.ok(rule, "rule not found: postgresql-partition-key-first");
const check = (code, fileName = "migrations/001_orders.sql") => rule.check(code, { fileName });
test("postgresql-partition-key-first rejects PARTITION BY after data or outside the primary key", () => {
  for (const code of [
    "-- existing orders table already has production data\nCREATE TABLE orders (id BIGINT PRIMARY KEY, created_at TIMESTAMPTZ) PARTITION BY RANGE (created_at);\n",
    "ALTER TABLE orders PARTITION BY RANGE (created_at);\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /partition|key|existing|data/i);
  }
});
test("postgresql-partition-key-first accepts a keyed partition table and skips docs", () => {
  assert.equal(check("CREATE TABLE orders (id BIGINT, created_at TIMESTAMPTZ, PRIMARY KEY (id, created_at)) PARTITION BY RANGE (created_at);\n").pass, true);
  assert.match(check("CREATE TABLE orders (id BIGINT, created_at TIMESTAMPTZ) PARTITION BY RANGE (created_at);\n", "README.md").note, /skip/i);
});
