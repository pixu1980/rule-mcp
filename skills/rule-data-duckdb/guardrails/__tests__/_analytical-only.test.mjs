/** Red suite for duckdb-analytical-only: DuckDB is used for analytics, not OLTP writes. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-duckdb")?.guardrails ?? []).find((entry) => entry.id === "duckdb-analytical-only");
assert.ok(rule, "rule not found: duckdb-analytical-only");
const check = (code, fileName = "src/repositories/orders.sql") => rule.check(code, { fileName });
test("duckdb-analytical-only rejects auto-increment ids and point-write request patterns", () => {
  for (const code of ["CREATE TABLE orders (id INTEGER PRIMARY KEY AUTO_INCREMENT, status VARCHAR);\n", "UPDATE orders SET status = 'paid' WHERE id = 1;\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /analytical|OLTP|auto-increment|update/i);
  }
});
test("duckdb-analytical-only accepts aggregation and skips non-SQL files", () => {
  assert.equal(check("SELECT region, SUM(revenue) FROM sales GROUP BY region;\n").pass, true);
  assert.match(check("CREATE TABLE orders (id INTEGER PRIMARY KEY AUTO_INCREMENT);\n", "README.md").note, /skip/i);
});
