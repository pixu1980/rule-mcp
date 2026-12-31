/** Red suite for mongodb-no-unbounded-array: array updates carry a bound. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-data-mongodb")?.guardrails ?? []).find((entry) => entry.id === "mongodb-no-unbounded-array");
assert.ok(rule, "rule not found: mongodb-no-unbounded-array");
const check = (code, fileName = "src/db/users.js") => rule.check(code, { fileName });
test("mongodb-no-unbounded-array rejects $push without $slice and schema comments that grow forever", () => {
  for (const code of ["await users.updateOne({ _id }, { $push: { events: event } });\n", "// events grows forever\nconst user = { events: [] };\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /array|bound|unbounded|slice/i);
  }
});
test("mongodb-no-unbounded-array accepts capped $push and skips docs", () => {
  assert.equal(check("await users.updateOne({ _id }, { $push: { events: { $each: [event], $slice: -50 } } });\n").pass, true);
  assert.match(check("await users.updateOne({ _id }, { $push: { events: event } });\n", "README.md").note, /skip/i);
});
