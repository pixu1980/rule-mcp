/** Red suite for sql-no-select-star: application queries name their columns. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sql")?.guardrails ?? []).find((entry) => entry.id === "sql-no-select-star");
assert.ok(rule, "rule not found: sql-no-select-star");
const check = (code, fileName = "src/repositories/users.sql") => rule.check(code, { fileName });
test("sql-no-select-star rejects SELECT * in application queries", () => {
  for (const code of ["SELECT * FROM users WHERE id = ?;\n", "select * from orders;\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /SELECT \*|columns/i);
  }
});
test("sql-no-select-star accepts explicit columns and skips non-SQL files", () => {
  assert.equal(check("SELECT id, email FROM users WHERE id = ?;\n").pass, true);
  assert.match(check("SELECT * FROM users;\n", "README.md").note, /skip/i);
});
