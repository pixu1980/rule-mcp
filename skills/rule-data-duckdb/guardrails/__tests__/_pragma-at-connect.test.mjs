/** Red suite for duckdb-pragma-at-connect: settings belong in connection setup. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-duckdb")?.guardrails ?? []).find((entry) => entry.id === "duckdb-pragma-at-connect");
assert.ok(rule, "rule not found: duckdb-pragma-at-connect");
const check = (code, fileName = "src/db/connect.js") => rule.check(code, { fileName });
test("duckdb-pragma-at-connect rejects ad-hoc SET/PRAGMA calls", () => {
  for (const code of ["const db = await DuckDB.create();\ndb.run(\"SET memory_limit = '2GB'\");\n", 'db.exec("PRAGMA threads = 4");\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /pragma|connect|setup|SET/i);
  }
});
test("duckdb-pragma-at-connect accepts configuration at connection setup and skips docs", () => {
  assert.equal(check('const db = await DuckDB.create({ config: { memory_limit: "2GB" } });\n').pass, true);
  assert.match(check("db.run(\"SET memory_limit = '2GB'\");\n", "README.md").note, /skip/i);
});
