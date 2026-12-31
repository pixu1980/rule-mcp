/** Red suite for sql-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sql")?.guardrails ?? []).find((entry) => entry.id === "sql-owner-named");
assert.ok(rule, "rule not found: sql-owner-named");
const check = (code, fileName = "skills/rule-data-sql/SKILL.md") => rule.check(code, { fileName });
test("sql-owner-named rejects migration/transaction sections naming no owner", () => {
  for (const code of [
    "## Migration Patterns\n\nAlways write reversible migrations with down scripts.\n",
    "## Transaction Management\n\nKeep transactions short and handle conflicts.\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("sql-owner-named accepts pointers to inherited rules and skips other docs", () => {
  assert.equal(check("## Migration Patterns\n\nFollow the `migration-safety` rule owned by rule-data.\n").pass, true);
  assert.match(check("## Migration Patterns\n\nNo owner.\n", "README.md").note, /skip/i);
});
