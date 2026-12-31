/** Red suite for sqlite-wal (retained backlog): raw SQL journal_mode is WAL. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-sqlite")?.guardrails ?? []).find((entry) => entry.id === "sqlite-wal");
assert.ok(rule, "rule not found: sqlite-wal");
const check = (code, fileName = "migrations/001_setup.sql") => rule.check(code, { fileName });
test("sqlite-wal rejects raw SQL PRAGMA journal_mode = DELETE/MEMORY/TRUNCATE", () => {
  for (const code of ["PRAGMA journal_mode = DELETE;\n", "PRAGMA journal_mode = MEMORY;\nCREATE TABLE items (id INTEGER PRIMARY KEY);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /WAL|journal_mode|journal/i);
  }
});
test("sqlite-wal accepts WAL and skips docs", () => {
  assert.equal(check("PRAGMA journal_mode = WAL;\nCREATE TABLE items (id INTEGER PRIMARY KEY);\n").pass, true);
  assert.match(check("PRAGMA journal_mode = DELETE;\n", "README.md").note, /skip/i);
});
