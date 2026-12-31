/** Red suite for mongodb-operator-injection: filters are typed, not concatenated or raw. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongodb-operator-injection");
assert.ok(rule, "rule not found: mongodb-operator-injection");
const check = (code, fileName = "src/db/users.js") => rule.check(code, { fileName });
test("mongodb-operator-injection rejects $where concatenation and raw user filters", () => {
  for (const code of ['db.users.find({ $where: "this.email === \'" + email + "\'" });\n', "db.users.find(req.query);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /injection|filter|operator|\$where/i);
  }
});
test("mongodb-operator-injection accepts typed string filters and skips docs", () => {
  assert.equal(check("db.users.find({ email: String(email) });\n").pass, true);
  assert.match(check("db.users.find(req.query);\n", "README.md").note, /skip/i);
});
