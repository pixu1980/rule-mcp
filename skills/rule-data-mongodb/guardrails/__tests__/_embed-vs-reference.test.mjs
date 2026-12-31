/** Red suite for mongodb-embed-vs-reference: growing arrays are references, not embeds. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongodb-embed-vs-reference");
assert.ok(rule, "rule not found: mongodb-embed-vs-reference");
const check = (code, fileName = "src/db/users.js") => rule.check(code, { fileName });
test("mongodb-embed-vs-reference rejects an unbounded embedded collection", () => {
  const report = check("const user = { _id: ObjectId(), orders: [{ id: 1, total: 50 }] };\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /embed|reference|unbounded/i);
});
test("mongodb-embed-vs-reference accepts a bounded embed or reference and skips docs", () => {
  assert.equal(check("const order = { _id: ObjectId(), user_id: userId, total: 50 };\n").pass, true);
  assert.equal(check('const user = { _id: ObjectId(), profile: { theme: "dark" } };\n').pass, true);
  assert.match(check("const user = { orders: [] };\n", "README.md").note, /skip/i);
});
