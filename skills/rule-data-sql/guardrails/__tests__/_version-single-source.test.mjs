/** Red suite for sql-version-single-source: a dependency version has one source. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sql")?.guardrails ?? []).find((entry) => entry.id === "sql-version-single-source");
assert.ok(rule, "rule not found: sql-version-single-source");
const check = (code, fileName = "skills/rule-data-sqlite/SKILL.md") => rule.check(code, { fileName, fileList: [fileName, "skills/rule-data/SKILL.md"] });
test("sql-version-single-source rejects a floating title or duplicated version", () => {
  for (const code of [
    "# rule-data-sqlite - SQLite 3.x Best Practices & Scripts\n",
    "# rule-data-sqlite - SQLite 3.45+ Best Practices & Scripts\n\n| [rule-data-sqlite](../rule-data-sqlite/SKILL.md) | SQLite 3.45+ |\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /version|source|duplicate/i);
  }
});
test("sql-version-single-source accepts one exact version and skips non-data docs", () => {
  assert.equal(check("# rule-data-sqlite - SQLite 3.45+ Best Practices & Scripts\n").pass, true);
  assert.match(check("# rule-data-sqlite - SQLite 3.x\n", "README.md").note, /skip/i);
});
