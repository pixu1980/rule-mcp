/** Red suite for duckdb-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-duckdb")?.guardrails ?? []).find((entry) => entry.id === "duckdb-owner-named");
assert.ok(rule, "rule not found: duckdb-owner-named");
const check = (code, fileName = "skills/rule-data-duckdb/SKILL.md") => rule.check(code, { fileName });
test("duckdb-owner-named rejects sections delegating generic SQL or pooling without an owner", () => {
  for (const code of ["## Performance Tuning\n\nWrite SQL joins carefully and reuse connection pools.\n", "## Transactions\n\nKeep transactions short and handle conflicts.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("duckdb-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Performance Tuning\n\nGeneric SQL stays with rule-data-sql; pooling follows the inherited `connection-pool` rule owned by rule-data.\n").pass, true);
  assert.match(check("## Performance Tuning\n\nNo owner.\n", "README.md").note, /skip/i);
});
