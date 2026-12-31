/** Red suite for idb-versioned-schema: stores and indexes live in onupgradeneeded. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-indexed-db")?.guardrails ?? []).find((entry) => entry.id === "idb-versioned-schema");
assert.ok(rule, "rule not found: idb-versioned-schema");
const check = (code, fileName = "src/storage/db.js") => rule.check(code, { fileName });
test("idb-versioned-schema rejects store and index creation outside onupgradeneeded", () => {
  for (const code of ['const db = await openDB("app");\ndb.createObjectStore("items");\n', 'transaction.objectStore("items").createIndex("by_status", "status");\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /upgrade|version|schema/i);
  }
});
test("idb-versioned-schema accepts creation inside onupgradeneeded and skips docs", () => {
  assert.equal(check('req.onupgradeneeded = (ev) => {\n  ev.target.result.createObjectStore("items");\n};\n').pass, true);
  assert.match(check('db.createObjectStore("items");\n', "README.md").note, /skip/i);
});
