/** Red suite for mongodb-index-matches-query: indexes cover the query filter prefix. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongodb-index-matches-query");
assert.ok(rule, "rule not found: mongodb-index-matches-query");
const check = (code, fileName = "src/db/orders.js") => rule.check(code, { fileName });
test("mongodb-index-matches-query rejects a filter that is not an index prefix", () => {
  const report = check('db.orders.find({ status: "pending", total: { $gte: 100 } });\ndb.orders.createIndex({ user_id: 1, status: 1 });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /index|prefix|query/i);
});
test("mongodb-index-matches-query accepts matching prefix and skips docs", () => {
  assert.equal(check('db.orders.find({ status: "pending", total: { $gte: 100 } });\ndb.orders.createIndex({ status: 1, total: 1 });\n').pass, true);
  assert.match(check('db.orders.find({ status: "pending" });\n', "README.md").note, /skip/i);
});
