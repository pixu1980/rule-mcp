/** Red suite for sqlite-foreign-keys-on: every connection enables foreign keys. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sqlite")?.guardrails ?? []).find((entry) => entry.id === "sqlite-foreign-keys-on");
assert.ok(rule, "rule not found: sqlite-foreign-keys-on");
const check = (code, fileName = "src/db/connect.js") => rule.check(code, { fileName });
test("sqlite-foreign-keys-on rejects a connection without the pragma", () => {
  for (const code of ['const db = new Database("app.db");\n', 'const db = new Database("app.db");\ndb.pragma("foreign_keys = OFF");\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /foreign_keys|foreign key|pragma/i);
  }
});
test("sqlite-foreign-keys-on accepts the pragma and skips docs", () => {
  assert.equal(check('const db = new Database("app.db");\ndb.pragma("foreign_keys = ON");\n').pass, true);
  assert.match(check('const db = new Database("app.db");\n', "README.md").note, /skip/i);
});
