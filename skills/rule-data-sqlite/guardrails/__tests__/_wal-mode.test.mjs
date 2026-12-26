/** Red suite for sqlite-wal-mode: write-heavy connections select WAL. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sqlite")?.guardrails ?? []).find((entry) => entry.id === "sqlite-wal-mode");
assert.ok(rule, "rule not found: sqlite-wal-mode");
const check = (code, fileName = "src/db/connect.js") => rule.check(code, { fileName });
test("sqlite-wal-mode rejects rollback journal or missing WAL on write setup", () => {
  for (const code of [
    'const db = new Database("app.db");\ndb.pragma("journal_mode = DELETE");\ndb.prepare("INSERT INTO items (name) VALUES (?)");\n',
    'const db = new Database("app.db");\ndb.prepare("INSERT INTO items (name) VALUES (?)");\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /WAL|journal_mode|rollback|journal/i);
  }
});
test("sqlite-wal-mode accepts WAL on write setup and skips docs", () => {
  assert.equal(check('const db = new Database("app.db");\ndb.pragma("journal_mode = WAL");\ndb.prepare("INSERT INTO items (name) VALUES (?)");\n').pass, true);
  assert.match(check('const db = new Database("app.db");\n', "README.md").note, /skip/i);
});
