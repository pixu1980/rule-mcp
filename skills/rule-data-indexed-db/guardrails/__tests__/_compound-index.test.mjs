/** Red suite for idb-compound-index: multi-key queries have a compound index. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-indexed-db")?.guardrails ?? []).find((entry) => entry.id === "idb-compound-index");
assert.ok(rule, "rule not found: idb-compound-index");
const check = (code, fileName = "src/storage/queries.js") => rule.check(code, { fileName });
test("idb-compound-index rejects a multi-key range query with no compound index", () => {
  const report = check('const range = IDBKeyRange.bound(["active", from], ["active", to]);\nconst req = store.openCursor(range);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /compound|index/i);
});
test("idb-compound-index accepts a compound index and skips docs", () => {
  assert.equal(
    check('store.createIndex("by_type_status", ["type", "status"]);\nconst range = IDBKeyRange.bound(["active", from], ["active", to]);\nconst req = store.openCursor(range);\n')
      .pass,
    true,
  );
  assert.match(check('const range = IDBKeyRange.bound(["a", 1], ["a", 9]);\n', "README.md").note, /skip/i);
});
