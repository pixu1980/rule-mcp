/** Red suite for idb-no-await-in-transaction: no awaited work inside an open transaction. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-indexed-db")?.guardrails ?? []).find((entry) => entry.id === "idb-no-await-in-transaction");
assert.ok(rule, "rule not found: idb-no-await-in-transaction");
const check = (code, fileName = "src/storage/db.js") => rule.check(code, { fileName });
test("idb-no-await-in-transaction rejects awaited fetch inside an open transaction", () => {
  for (const code of [
    'const tx = db.transaction("items", "readwrite");\nawait fetch("/api/sync");\ntx.objectStore("items").put(item);\n',
    'const tx = db.transaction("items", "readwrite");\nawait api.save(item);\nawait tx.done;\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /transaction|await|network/i);
  }
});
test("idb-no-await-in-transaction accepts IDB-only awaits and skips docs", () => {
  assert.equal(check('const tx = db.transaction("items", "readwrite");\ntx.objectStore("items").put(item);\nawait tx.done;\n').pass, true);
  assert.match(check('const tx = db.transaction("x");\nawait fetch("/x");\n', "README.md").note, /skip/i);
});
