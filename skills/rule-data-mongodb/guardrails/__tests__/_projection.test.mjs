/** Red suite for mongo-projection: reads project the fields they need. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongo-projection");
assert.ok(rule, "rule not found: mongo-projection");
const check = (code, fileName = "src/db/users.js") => rule.check(code, { fileName });
test("mongo-projection rejects reads returning whole documents", () => {
  for (const code of ['db.users.find({ status: "active" });\n', "db.users.findOne({ _id });\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /projection|project|document/i);
  }
});
test("mongo-projection accepts projected reads and skips docs", () => {
  assert.equal(check('db.users.find({ status: "active" }, { name: 1, email: 1, _id: 0 });\n').pass, true);
  assert.match(check('db.users.find({ status: "active" });\n', "README.md").note, /skip/i);
});
