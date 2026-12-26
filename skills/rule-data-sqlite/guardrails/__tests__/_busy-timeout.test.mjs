/** Red suite for sqlite-busy-timeout: connections set a nonzero busy timeout. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sqlite")?.guardrails ?? []).find((entry) => entry.id === "sqlite-busy-timeout");
assert.ok(rule, "rule not found: sqlite-busy-timeout");
const check = (code, fileName = "src/db/connect.js") => rule.check(code, { fileName });
test("sqlite-busy-timeout rejects missing or zero busy timeout", () => {
  for (const code of ['const db = new Database("app.db");\ndb.pragma("foreign_keys = ON");\n', 'const db = new Database("app.db");\ndb.pragma("busy_timeout = 0");\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /busy_timeout|timeout|lock/i);
  }
});
test("sqlite-busy-timeout accepts a nonzero timeout and skips docs", () => {
  assert.equal(check('const db = new Database("app.db");\ndb.pragma("busy_timeout = 5000");\n').pass, true);
  assert.match(check('const db = new Database("app.db");\n', "README.md").note, /skip/i);
});
