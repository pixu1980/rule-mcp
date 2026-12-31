/** Red suite for mongo-esr-index: compound indexes follow equality-sort-range order. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongo-esr-index");
assert.ok(rule, "rule not found: mongo-esr-index");
const check = (code, fileName = "src/db/orders.js") => rule.check(code, { fileName });
test("mongo-esr-index rejects compound indexes that put range before equality or sort", () => {
  const report = check('db.orders.find({ status: "paid", total: { $gte: 100 } }).sort({ created_at: -1 });\ndb.orders.createIndex({ total: 1, status: 1, created_at: -1 });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /equality|sort|range|ESR|order/i);
});
test("mongo-esr-index accepts equality-sort-range order and skips docs", () => {
  assert.equal(
    check('db.orders.find({ status: "paid", total: { $gte: 100 } }).sort({ created_at: -1 });\ndb.orders.createIndex({ status: 1, created_at: -1, total: 1 });\n').pass,
    true,
  );
  assert.match(check("db.orders.createIndex({ total: 1, status: 1 });\n", "README.md").note, /skip/i);
});
