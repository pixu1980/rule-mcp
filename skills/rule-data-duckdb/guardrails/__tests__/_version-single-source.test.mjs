/** Red suite for duckdb-version-single-source: the DuckDB version has one source. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-duckdb")?.guardrails ?? []).find((entry) => entry.id === "duckdb-version-single-source");
assert.ok(rule, "rule not found: duckdb-version-single-source");
const check = (code, fileName = "skills/rule-data-duckdb/SKILL.md") => rule.check(code, { fileName, fileList: [fileName, "skills/rule-data/SKILL.md"] });
test("duckdb-version-single-source rejects a floating title or duplicated version", () => {
  for (const code of [
    "# rule-data-duckdb - DuckDB 1.x Best Practices & Scripts\n",
    "# rule-data-duckdb - DuckDB 1.1 Best Practices & Scripts\n\n| [rule-data-duckdb](../rule-data-duckdb/SKILL.md) | DuckDB 1.1 |\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /version|source|duplicate/i);
  }
});
test("duckdb-version-single-source accepts one exact version and skips non-data docs", () => {
  assert.equal(check("# rule-data-duckdb - DuckDB 1.1 Best Practices & Scripts\n").pass, true);
  assert.match(check("# rule-data-duckdb - DuckDB 1.x\n", "README.md").note, /skip/i);
});
