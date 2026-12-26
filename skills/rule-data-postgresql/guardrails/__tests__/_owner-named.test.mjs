/** Red suite for postgresql-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-postgresql")?.guardrails ?? []).find((entry) => entry.id === "postgresql-owner-named");
assert.ok(rule, "rule not found: postgresql-owner-named");
const check = (code, fileName = "skills/rule-data-postgresql/SKILL.md") => rule.check(code, { fileName });
test("postgresql-owner-named rejects sections delegating generic SQL, migrations or pooling without an owner", () => {
  for (const code of ["## Migration Scripts\n\nWrite reversible migrations with down scripts.\n", "## Connection Management\n\nSize pools for the workload.\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("postgresql-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Migration Scripts\n\nReversibility follows the inherited `migration-safety` rule; generic DDL stays with rule-data-sql.\n").pass, true);
  assert.match(check("## Migration Scripts\n\nNo owner.\n", "README.md").note, /skip/i);
});
