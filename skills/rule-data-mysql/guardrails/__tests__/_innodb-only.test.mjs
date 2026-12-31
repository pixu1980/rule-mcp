/** Red suite for mysql-innodb-only: MySQL tables use the InnoDB engine. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mysql")?.guardrails ?? []).find((entry) => entry.id === "mysql-innodb-only");
assert.ok(rule, "rule not found: mysql-innodb-only");
const check = (code, fileName = "migrations/001_orders.sql") => rule.check(code, { fileName });
test("mysql-innodb-only rejects non-InnoDB storage engines", () => {
  for (const code of ["CREATE TABLE orders (id BIGINT PRIMARY KEY) ENGINE=MyISAM;\n", "CREATE TABLE cache (k VARCHAR(32)) ENGINE=MEMORY;\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /InnoDB|engine|MyISAM|storage/i);
  }
});
test("mysql-innodb-only accepts InnoDB and skips docs", () => {
  assert.equal(check("CREATE TABLE orders (id BIGINT PRIMARY KEY) ENGINE=InnoDB;\n").pass, true);
  assert.match(check("CREATE TABLE orders (id BIGINT PRIMARY KEY) ENGINE=MyISAM;\n", "README.md").note, /skip/i);
});
