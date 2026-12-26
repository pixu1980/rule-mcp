/** Red suite for sqlite-owner-named: delegating sections name their owner. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sqlite")?.guardrails ?? []).find((entry) => entry.id === "sqlite-owner-named");
assert.ok(rule, "rule not found: sqlite-owner-named");
const check = (code, fileName = "skills/rule-data-sqlite/SKILL.md") => rule.check(code, { fileName });
test("sqlite-owner-named rejects sections delegating generic SQL, pooling or migrations without an owner", () => {
  for (const code of [
    "## Backup & Migration\n\nWrite reversible migrations with down scripts.\n",
    "## DDL Scripts: CREATE / ALTER / DROP\n\nUse ALTER TABLE and DROP TABLE carefully.\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /owner|rule/i);
  }
});
test("sqlite-owner-named accepts named owners and skips other docs", () => {
  assert.equal(check("## Backup & Migration\n\nReversibility follows the inherited `migration-safety` rule; generic DDL stays with rule-data-sql.\n").pass, true);
  assert.match(check("## Backup & Migration\n\nNo owner.\n", "README.md").note, /skip/i);
});
