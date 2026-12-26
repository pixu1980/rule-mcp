/** Red suite for idb-quota-handled: IndexedDB writes handle QuotaExceededError. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-indexed-db")?.guardrails ?? []).find((entry) => entry.id === "idb-quota-handled");
assert.ok(rule, "rule not found: idb-quota-handled");
const check = (code, fileName = "src/storage/db.js") => rule.check(code, { fileName });
test("idb-quota-handled rejects a write path with no quota branch", () => {
  const report = check('async function save(item) {\n  const tx = db.transaction("items", "readwrite");\n  tx.objectStore("items").put(item);\n  await tx.done;\n}\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /quota|QuotaExceededError|storage/i);
});
test("idb-quota-handled accepts a quota branch and skips docs", () => {
  assert.equal(check('try { store.put(item); } catch (error) { if (error.name === "QuotaExceededError") alertQuota(); }\n').pass, true);
  assert.match(check("store.put(item);\n", "README.md").note, /skip/i);
});
